# Snake AI Template


Jendela chat dengan percakapan kosong. Template memuat antarmuka dan penghubung API kompatibel OpenAI. Data percakapan hanya ada dalam tab saat terbuka.

## Menjalankan secara lokal

1. Gunakan Node.js 20 atau lebih baru.
2. Salin .env.example menjadi .env dan isi CHAT_API_URL dengan URL lengkap HTTPS endpoint chat completions dari penyedia Anda.
3. Isi CHAT_API_KEY dan CHAT_MODEL. Nilai contoh sengaja kosong.
4. Jalankan node --env-file=.env server.mjs, lalu buka http://127.0.0.1:4180.
5. Ketik pesan dan klik Kirim. Jawaban ditampilkan dalam percakapan yang sama. Muat ulang halaman untuk mengosongkan percakapan.

Endpoint provider menerima model dan messages dan mengembalikan choices[0].message.content sebagai teks. Kredensial dibaca di server. Template berjalan di loopback dan tidak mengikutsertakan autentikasi akun, sesi produksi, data pengguna, atau deployment.
