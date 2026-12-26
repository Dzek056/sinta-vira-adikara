WEBSITE PENGUMUMAN SINTA VIRA ADIKARA (SVA)

ISI PAKET
- index.html: halaman pengumuman peserta
- admin.html: halaman admin untuk membuat link pribadi
- netlify/functions/create-link.mjs: membuat token terenkripsi
- netlify/functions/verify-token.mjs: memeriksa dan membuka token
- netlify.toml: konfigurasi Netlify

PENTING
Website ini memakai Netlify Functions. Jangan hanya mengunggah index.html secara terpisah atau memakai drag-and-drop file HTML biasa; fungsi server harus ikut ter-deploy.

CARA MENERBITKAN
1. Buat akun GitHub dan Netlify jika belum punya.
2. Buat repository GitHub baru, misalnya sva-announcement.
3. Unggah SEMUA isi folder sva-site ke repository (index.html, admin.html, netlify.toml, folder netlify beserta functions).
4. Di Netlify pilih Add new project > Import an existing project > GitHub, pilih repository sva-announcement, lalu deploy. Build command boleh dikosongkan; publish directory isi titik (.). Netlify membaca netlify.toml untuk fungsi.
5. Setelah deploy, buka Site configuration > Environment variables (atau Project configuration > Environment variables) dan tambahkan:
   ADMIN_PASSWORD = kata sandi admin rahasia pilihan panitia
   TOKEN_SECRET = 64 karakter heksadesimal acak (32 byte)
6. Untuk membuat TOKEN_SECRET di komputer yang memiliki OpenSSL, jalankan: openssl rand -hex 32
   Salin hasilnya ke nilai TOKEN_SECRET. Jangan kirim nilai ini ke peserta atau unggah ke GitHub.
7. Setelah menyimpan environment variables, lakukan redeploy agar fungsi membaca pengaturan baru.
8. Buka https://ALAMAT-SITUS-KAMU.netlify.app/admin.html untuk masuk ke halaman admin.
9. Masukkan ADMIN_PASSWORD dan nama peserta yang lolos, lalu tekan BUAT LINK PRIBADI. Kirim URL yang muncul hanya kepada peserta tersebut.

KEAMANAN DAN BATASAN
- Nama peserta dienkripsi di dalam token; penerima tidak bisa mengganti nama hanya dengan mengedit URL.
- ADMIN_PASSWORD dan TOKEN_SECRET hanya disimpan sebagai environment variables Netlify, bukan di file website.
- Siapa pun yang memiliki link peserta dapat membuka pengumuman tersebut. Karena itu, kirim link secara pribadi dan jangan unggah ke grup atau media sosial.
- Jangan pernah membagikan kata sandi admin atau TOKEN_SECRET.
- Untuk mengganti desain, edit index.html. Untuk mengganti teks admin, edit admin.html.
