const form = document.querySelector('#composerForm');
const input = document.querySelector('#messageInput');
const status = document.querySelector('#status');
const welcome = document.querySelector('#welcomeView');
const chat = document.querySelector('#chatView');
const list = document.querySelector('#messageList');
const history = document.querySelector('#history');
const historyList = document.querySelector('#historyList');
const send = form.querySelector('button[type=submit]');
const threads = [];
let messages = [];

function render() {
  welcome.classList.toggle('hidden', messages.length > 0);
  chat.classList.toggle('hidden', messages.length === 0);
  list.replaceChildren();
  for (const { role, content } of messages) {
    const message = document.createElement('article');
    message.className = 'chat-entry ' + role;
    const author = document.createElement('strong');
    author.textContent = role === 'user' ? 'Kamu' : 'Snake AI';
    const body = document.createElement('p');
    body.textContent = content;
    message.append(author, body);
    list.append(message);
  }
  chat.scrollTop = chat.scrollHeight;
}

for (const button of document.querySelectorAll('[data-new]')) {
  button.addEventListener('click', () => {
    messages = [];
    input.value = '';
    status.textContent = '';
    render();
    input.focus();
  });
}

for (const button of document.querySelectorAll('[data-history]')) {
  button.addEventListener('click', () => {
    historyList.replaceChildren();
    if (!threads.length) historyList.textContent = 'Belum ada percakapan.';
    for (const thread of threads) {
      const entry = document.createElement('button');
      entry.type = 'button';
      entry.textContent = thread[0].content.slice(0, 70);
      entry.addEventListener('click', () => {
        messages = thread;
        status.textContent = '';
        history.close();
        render();
      });
      historyList.append(entry);
    }
    history.showModal();
  });
}
document.querySelector('#showInfo').addEventListener('click', () => document.querySelector('#info').showModal());

fetch('/api/mode').then(response => response.json()).then(({ provider }) => {
  document.querySelector('#mode').textContent = provider ? 'API' : 'Demo';
}).catch(() => { status.textContent = 'Status server belum tersedia.'; });

input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    form.requestSubmit();
  }
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  const content = input.value.trim();
  if (!content || send.disabled) return;

  const thread = messages;
  const wasEmpty = thread.length === 0;
  thread.push({ role: 'user', content });
  input.value = '';
  status.textContent = 'Menyiapkan jawaban…';
  send.disabled = true;
  render();
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: thread.slice(-11) }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Gagal mengirim pesan.');
    thread.push({ role: 'assistant', content: result.reply });
    if (wasEmpty) threads.unshift(thread);
    if (messages === thread) status.textContent = '';
  } catch (error) {
    thread.pop();
    if (messages === thread) {
      input.value = content;
      status.textContent = error.message;
    }
  } finally {
    send.disabled = false;
    render();
  }
});
