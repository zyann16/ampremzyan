# AM PREMOM ZYAN — Frontend + Yj API backend

Project untuk GitHub + Vercel. Tampilan lama dipertahankan; integrasi Alight Motion Magic Link ditambahkan melalui Vercel Serverless Functions.

## Integrasi Alight Motion yang ditambahkan
- `POST /api/alight/send` menerima `{ "email": "..." }`, lalu memanggil `GET https://api.qsr.web.id/alight/send` dari server.
- `POST /api/alight/verify` menerima `{ "email": "...", "link": "https://..." }`, lalu memanggil `GET https://api.qsr.web.id/alight/verify` dari server.
- API Key hanya dibaca dari environment variable server dan tidak dimasukkan ke HTML/JavaScript frontend.
- Frontend menyediakan input email, tombol kirim Magic Link, input link dari email, dan tombol verifikasi.

## Environment Variables Vercel
Di Project → Settings → Environment Variables, tambahkan untuk Production (dan Preview jika ingin menguji Preview Deployment):

| Name | Value |
|---|---|
| `QSR_API_BASE_URL` | `https://api.qsr.web.id` |
| `QSR_API_KEY` | API key Yj API milik pemilik project |

Setelah menambahkan atau mengubah variabel, lakukan redeploy agar fungsi server membaca konfigurasi terbaru. Jangan menaruh API Key di `index.html`, `script.js`, atau file yang dikirim ke browser.

## Deploy
1. Ekstrak ZIP ini.
2. Upload seluruh ISI folder project ke root repository GitHub yang terhubung ke Vercel. Pastikan folder `api/`, `assets/`, `index.html`, `script.js`, dan `style.css` berada di root.
3. Commit perubahan. Vercel akan membuat deployment baru.
4. Pastikan kedua Environment Variables di atas sudah ada pada project Vercel yang benar.
5. Setelah deployment selesai, buka halaman Create AM Prem dan uji dengan email milik sendiri.

## Cara menggunakan fitur
1. Masuk ke halaman Create AM Prem.
2. Masukkan email Alight Motion, lalu tekan **Kirim Magic Link**.
3. Periksa Inbox/Spam email dari Alight Creative.
4. Salin tautan Magic Link lengkap dari email dan tempel di kolom verifikasi.
5. Pastikan email yang digunakan sama, lalu tekan **Verifikasi Magic Link**.

## Batasan dan keamanan penting
- Login/Register di project ini masih **mode pratinjau frontend**, bukan autentikasi sungguhan dan tidak melindungi endpoint API.
- Karena autentikasi dan database pengguna belum dibuat, jangan promosikan atau buka fitur API ini untuk publik/produksi berbayar dulu. Siapa pun yang mengetahui URL deployment dapat mencoba memanggil endpoint. Sebelum penggunaan publik, tambahkan autentikasi server-side, pembatasan penggunaan/rate limit persisten, dan pencatatan transaksi.
- Endpoint mengikuti dokumentasi Yj API pada screenshot yang diberikan: metode upstream GET, parameter `apikey` + `email` untuk send, dan `apikey` + `email` + `link` untuk verify.
- Respons API ditampilkan sebagai pesan status. Bentuk respons sukses dan kegagalan dapat bergantung pada Yj API.
- Menu Tools, Viu Premium, riwayat, dan profil masih berupa placeholder/pratinjau.
- QRIS admin ada di `assets/qris-admin.jpg`; pastikan gambar dan QRIS masih benar sebelum dipublikasikan.

## Struktur tambahan
```text
api/
  _lib/qsr.js
  alight/
    send.js
    verify.js
```
