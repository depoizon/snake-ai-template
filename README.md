# Snake AI

Versi lokal antarmuka Snake AI dengan logo, layar awal, dan kotak pesan dari desain yang tampil di portfolio. Kamu bisa mengirim pesan, membuat chat baru, dan membuka riwayat selama tab masih aktif.

![Hasil percakapan di mode demo](docs/preview.webp)

[Lihat tampilan ponsel](docs/mobile.webp) · [Layar awal](docs/home.webp)

## Coba tanpa akun atau API key

1. Pasang Node.js 22 atau yang lebih baru.
2. Jalankan `git clone https://github.com/depoizon/snake-ai-template.git` dan masuk ke folder `snake-ai-template`.
3. Jalankan `node server.mjs`.
4. Buka [http://127.0.0.1:4180](http://127.0.0.1:4180), ketik pesan, lalu tekan **Enter** atau tombol kirim. Gunakan **Shift+Enter** untuk baris baru.

Mode demo menghasilkan jawaban contoh tanpa koneksi ke penyedia AI. Template ini mencakup percakapan lokal. Sistem akun, pembayaran, dan langganan aplikasi produksi berada di luar cakupannya.

## Gunakan penyedia AI

Salin `.env.example` menjadi `.env`. Isi ketiga pengaturan berikut lalu jalankan `node --env-file=.env server.mjs`.

| Pengaturan | Isi |
| --- | --- |
| `CHAT_API_URL` | URL HTTPS lengkap untuk endpoint Chat Completions penyedia yang kompatibel dengan OpenAI, termasuk segmen `/chat/completions` |
| `CHAT_API_KEY` | Kunci API dari penyedia |
| `CHAT_MODEL` | ID model persis seperti yang dicantumkan penyedia |
| `PORT` | Opsional, port lokal (bawaan `4180`) |

Web menampilkan **API** saat terhubung dalam mode penyedia. Kunci dibaca di server dan berkas `.env` diabaikan Git. Jika respons gagal, periksa URL, ID model, dan izin kunci. Server mengikat koneksi ke loopback dan dirancang untuk penggunaan lokal.
