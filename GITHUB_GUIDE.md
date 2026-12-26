# Panduan Mengelola Portofolio Arsitektur di GitHub

> **Catatan Versi 2 (`v2-astro-monograph`):** Branch ini berisi rebuild portofolio menggunakan **Astro** + Content Collections (`src/content/projects/*.md`) dan data profil terpusat (`src/data/site.ts`). Aturan visual lengkap ada di [`DESIGN.md`](./DESIGN.md), dan ringkasan migrasi/deploy GitHub Actions ada di [`README.md`](./README.md). Jangan merge ke `main` sebelum gambar asli dan data `[To Be Filled]` selesai diisi.

Halo **Adhin**! Panduan ini dibuat khusus untuk kamu — mahasiswa arsitektur tanpa latar belakang coding maupun Git — supaya kamu bisa mengelola, memperbarui, dan memamerkan portofolio **[addnif9122003-web.github.io](https://addnif9122003-web.github.io/)** dengan tenang, rapi, dan aman.

Kamu tidak perlu menghafal perintah terminal yang rumit. Cukup pahami cara kerjanya dengan analogi dunia arsitektur, lalu arahkan AI (seperti Antigravity) memakai template prompt siap pakai di bawah.

---

## Bagian 1 — Mental Model: Git vs GitHub (Analogi Dunia Arsitektur)

Bayangkan proses mengerjakan tugas studio di laptop:

> `TugasStudio4_Final.skp`  
> `TugasStudio4_Final_Revisi1.skp`  
> `TugasStudio4_Final_Revisi2_Fix.skp`  
> `TugasStudio4_Final_Revisi2_FixBanget_Print.skp`

Pasti familiar, kan? Cara ini bikin bingung: *file mana yang benar-benar terakhir? Apa saja yang diubah dibanding versi kemarin? Kalau desain baru ternyata jelek, bagaimana cara balik ke versi sebelum revisi?*

Di sinilah **Git** dan **GitHub** bekerja:

| Istilah | Analogi Dunia Arsitektur | Fungsi Sebenarnya |
|---|---|---|
| **Git** | Buku log revisi otomatis di meja studio | Mencatat setiap perubahan file di dalam satu folder proyek yang sama — tanpa perlu bikin salinan file `FixBanget` berkali-kali. |
| **GitHub** | Lemari arsip studio online + galeri pameran | Menyimpan salinan aman proyekmu di internet, menampilkan riwayat revisi, dan memudahkan kolaborasi/review. |
| **GitHub Pages** | Papan pameran permanen di depan galeri | Otomatis menerbitkan isi folder website (`index.html`, gambar, PDF CV) menjadi link live profesional yang bisa dibuka siapa saja dari HP atau laptop. |

### Kenapa GitHub Pages Jadi Keunggulan Besar untuk Mahasiswa Arsitektur?
- **Gratis & bebas iklan:** Tidak perlu bayar hosting atau domain untuk memulai.
- **Ringan & langsung terbuka:** Recruiter atau principal biro arsitektur cukup klik satu link — tidak perlu download PDF 80 MB atau menunggu Canva/Google Drive loading lambat.
- **Selalu rapi di HP & Desktop:** Bisa dibaca nyaman saat recruiter membuka lamaran magang di sela rapat.
- **Mudah di-print jadi PDF:** Website ini sudah punya stylesheet khusus print (`@media print`).
- **Nilai tambah profesional:** Menunjukkan kerapian struktur berpikir, literasi digital, dan kesiapan kerja modern.

---

## Bagian 2 — 7 Konsep Inti yang Perlu Dipahami (Tanpa Hafal Command)

Kamu tidak perlu jadi programmer. Cukup kenali 7 istilah ini saat berdiskusi dengan AI:

1. **Repository (Repo)**  
   Satu folder induk proyek di GitHub. Untuk portofolio ini, reponya bernama `addnif9122003-web.github.io`. Semua file website, gambar, PDF CV, dan panduan ini tersimpan di dalam satu lemari arsip ini.

2. **Commit**  
   Satu titik simpan (*snapshot*) perubahan yang rapi, lengkap dengan judul catatan singkat (misalnya: *"Ganti proyek Teras Baca dengan tugas Studio III"*). Kalau di kemudian hari ada kesalahan, kita bisa melacak atau mengembalikan perubahan persis ke commit sebelumnya.

3. **Branch**  
   Ibarat **kertas kalkir / tracing paper** yang diletakkan di atas gambar utama. Kamu bisa mencoba ubahan besar (misalnya merombak warna atau layout halaman) di branch terpisah tanpa merusak website live yang sedang diakses recruiter.

4. **Pull Request (PR)**  
   Meja asistensi sebelum perubahan di kertas kalkir (*branch*) resmi digabung ke gambar utama (`main`). Lewat PR, perubahan bisa diperiksa dulu satu per satu sebelum dipublikasikan.

5. **`.gitignore`**  
   Daftar aturan "jangan ikut dimasukkan ke lemari arsip publik". Di portofolio ini, `.gitignore` otomatis menahan file sampah sistem (`.DS_Store`, `Thumbs.db`) **dan** file sumber arsitektur yang sangat besar (`.dwg`, `.rvt`, `.skp`, `.3dm`, `.psd`, `.indd`, `.blend`, `.zip`, dll.) supaya repo tetap ringan dan tidak error saat di-upload.

6. **`README.md`**  
   Halaman sampul / lembar pengantar yang langsung tampil ketika orang membuka halaman repository di GitHub. Isinya ringkas, berbahasa Inggris, dan memberi konteks profesional bagi recruiter atau studio.

7. **GitHub Pages**  
   Fitur hosting statis gratis milik GitHub. Selama nama repo mengikuti pola `<username>.github.io`, setiap perubahan yang masuk ke branch utama (`main`) akan otomatis diperbarui di website live dalam beberapa detik sampai sekitar 1–2 menit. (File kosong `.nojekyll` menjaga agar GitHub langsung menampilkan file HTML/CSS/JS apa adanya.)

---

## Bagian 3 — Cara Optimal Mengedit Portofolio Dibantu AI (Antigravity)

Kamu paling nyaman mengarahkan AI lewat chat untuk melakukan perubahan sehari-hari. Agar hasilnya selalu rapi dan aman, ikuti 5 kebiasaan sederhana ini:

1. **Preview dulu sebelum push:** Minta AI memperlihatkan hasil lokal atau merangkum perubahan sebelum dikirim ke GitHub live.
2. **Satu tugas fokus per perubahan:** Misalnya ganti proyek dulu, lalu di langkah berikutnya ganti CV. Lebih mudah dicek daripada mengubah semuanya sekaligus.
3. **Minta pesan commit yang jelas:** Contoh bagus: `"Update Teras Baca images and area table"` (bukan `"update"` atau `"fix"`).
4. **Selalu minta kompresi gambar otomatis:** Setiap memasukkan render baru atau foto maket, minta AI mengecilkan ukuran gambar ke target `< 400 KB` tanpa membuatnya pecah.
5. **Gunakan branch/PR untuk rombakan besar:** Kalau cuma ganti teks atau 1 foto, cukup langsung commit. Kalau ingin ganti total tema warna atau tata letak baru, minta AI buatkan branch terpisah dulu.

### 5 Template Prompt Siap Pakai (Copy-Paste)

Tinggal salin prompt yang sesuai, isi bagian di dalam `[tanda kurung]`, lalu kirim ke AI.

#### 1. Mengganti Contoh Case Study 1 dengan Proyek Studio Asli
```text
Tolong ganti seluruh isi Case Study contoh "Teras Baca" di index.html dengan proyek studio asli saya.
Sumber bahan saya ada di: [lampirkan PDF / link Google Slides / ekspor Canva / ringkasan teks & sketsa].

Detail proyek:
- Judul proyek: [Nama Proyek]
- Tipologi & Lokasi: [mis. Fasilitas Publik / Bandung, Indonesia]
- Luas lahan / bangunan: [mis. 900 m²]
- Mata kuliah & tahun: [mis. Studio Perancangan Arsitektur III · 2025]
- Peran: [Individu / Tim — jelaskan kontribusi saya]
- Software: [mis. AutoCAD, SketchUp, Enscape, Photoshop]

Tolong tetap pertahankan gaya editorial monokrom, hierarki 01–05, hapus label SAMPLE pada proyek ini, perbarui tabel ruang sesuai data saya, lalu cek semua path gambar sebelum commit dengan pesan yang jelas.
```

#### 2. Mengganti Gambar Render, Denah, dan Potongan (+ Kompresi < 400 KB)
```text
Saya baru menyiapkan gambar baru untuk portofolio:
- Hero eksterior: [nama file baru] -> ganti assets/images/featured-hero.jpg
- Interior / suasana ruang: [nama file baru] -> ganti assets/images/featured-courtyard.jpg
- Gambar proyek lain (opsional): [nama file baru] -> ganti [path file lama]

Tolong:
1. Resize gambar foto/render ke lebar maks 1400–1800px (progresif JPG atau WebP) dengan ukuran file di bawah 400 KB per gambar agar website tetap cepat.
2. Untuk gambar garis/denah/potongan berformat SVG, pastikan rapi dan valid XML.
3. Perbarui teks alt dan keterangan gambar (Fig. 01–05) di index.html agar akurat.
4. Laporkan ukuran file akhir dalam KB dan cek semua link gambar berjalan baik.
```

#### 3. Mengubah Proyek "Work in Progress" Menjadi Case Study Penuh / Menambah Proyek Baru
```text
Proyek [Ruang Hening / Timber & Shadow / Nama Proyek Baru] sudah siap ditampilkan sebagai [Case Study penuh / entri Work in Progress baru].

Ini bahan proyeknya:
- Ringkasan masalah desain & konsep: [tulis singkat]
- Tahap / status sekarang: [mis. Selesai Studio IV / Schematic Design / Model Fisik]
- Daftar gambar & caption yang tersedia: [sebutkan]

Tolong ikuti desain editorial monochrome di index.html dan styles.css tanpa menambah library atau framework baru, pastikan responsif di layar HP, dan perbarui nomor urut 01, 02, 03 secara konsisten.
```

#### 4. Mengupdate Data Pribadi (Kampus, Bio, Email, LinkedIn, Software, dan CV PDF)
```text
Tolong perbarui data pribadi di index.html, README.md, dan link yang terkait dengan data resmi saya berikut:
- Nama lengkap: Adhin Hanif Anadi
- Status: [mis. Mahasiswa Arsitektur Semester 6, Universitas ...]
- Kota/Basis: [mis. Yogyakarta, Indonesia]
- Email kerja: [email-kerja@domain.com] (JANGAN masukkan nomor HP/WA atau alamat rumah)
- LinkedIn: [https://linkedin.com/in/username]
- Daftar software yang saya kuasai: [Drafting/BIM, 3D, Render/Layout, Web]

Saya juga sudah menyiapkan file CV baru di [lokasi file PDF]. Tolong ganti assets/cv/Adhin-Hanif-Anadi-CV.pdf dan cek ukuran filenya agar ringan (< 2 MB) dan bisa dibuka normal.
```

#### 5. Audit Kualitas Visual & Mobile Sebelum Di-Push ke Live Site
```text
Sebelum perubahan ini di-push ke GitHub Pages, tolong lakukan audit menyeluruh terhadap portofolio saya:
1. Cek apakah semua path gambar, SVG, link CV, email, dan LinkedIn valid (tidak ada 404).
2. Pastikan tidak ada teks placeholder/sample yang tertinggal atau data sensitif (nomor HP, alamat rumah, NIM).
3. Cek kerapian tampilan pada ukuran desktop, tablet, dan mobile (390px) serta fungsi lightbox dan tombol salin email.
4. Cek sintaks script.js dan ukuran semua aset gambar.
Berikan ringkasan apa yang sudah aman dan apa yang masih perlu saya perbaiki sebelum push.
```

---

## Bagian 4 — Aturan Emas Portofolio Arsitektur di GitHub

### A. Optimasi Gambar & File Aset

| Jenis File | Aturan Pakai | Keterangan |
|---|---|---|
| Foto render / maket | **JPG progresif atau WebP**, lebar `1400–1800 px`, ukuran **`< 400 KB`** | Tetap tajam di layar laptop/Retina, tapi loading kurang dari 1 detik. |
| Diagram, denah skematik, potongan garis | **SVG** (atau PNG terkompresi bersih) | Tetap tajam walau di-zoom di dalam lightbox. |
| CV publik | **PDF**, usahakan **`< 2 MB`** (idealnya `< 500 KB`) | Simpan satu file di `assets/cv/Adhin-Hanif-Anadi-CV.pdf`. |
| File sumber berat (`.dwg`, `.dxf`, `.rvt`, `.rfa`, `.skp`, `.skb`, `.3dm`, `.psd`, `.ai`, `.indd`, `.blend`, `.fbx`, `.obj`, `.zip`) | **TIDAK di-upload ke GitHub** | Otomatis diblokir oleh `.gitignore` agar repo tidak lemot, membengkak, atau gagal di-push. |

**Kalau punya booklet portofolio PDF 40 MB atau model 3D interaktif?**  
Simpan file beratnya di tempat yang tepat, lalu taruh **link-nya saja** di website:
- Booklet PDF lengkap -> upload ke **Google Drive** (mode *Anyone with the link can view*) atau **Issuu**.
- Model 3D interaktif -> upload ke **Sketchfab**, **Speckle**, atau viewer online lainnya.
- File kerja mentah (`.rvt`, `.skp`, `.dwg`) -> simpan di Google Drive pribadi / harddisk eksternal / cloud kampus.

### B. Checklist Privasi Repository Publik

Ingat: repo `*.github.io` bersifat **publik** — siapa saja di internet (termasuk mesin pencari) bisa melihat isi file dan riwayat commit-nya.

**BOLEH di-commit:**
- Nama lengkap, status mahasiswa arsitektur, nama universitas (tanpa NIM).
- Kota/negara secara umum (mis. *Yogyakarta, Indonesia* atau *Indonesia*).
- Email khusus karier/portofolio (lebih baik email profesional terpisah dari akun utama).
- Link LinkedIn, GitHub, Behance/Issuu (jika ada).
- Gambar render, foto maket, denah, potongan, dan diagram proyek akademik yang sudah bebas hak publikasi.
- CV versi web/publik (sudah disensor nomor HP & alamat rumah).

**JANGAN PERNAH di-commit:**
- Nomor WhatsApp / nomor telepon pribadi.
- Alamat rumah lengkap / alamat kos.
- NIM, NIK/KTP, paspor, SIM, atau tanda tangan scan.
- Transkrip nilai atau dokumen administratif pribadi.
- Gambar kerja, RAB, foto site, atau brief proyek klien/kantor yang terikat **NDA / kerahasiaan**.
- File password, token, API key, atau file crack/lisensi software.

---

## Bagian 5 — Checklist 5 Menit Optimasi Profil GitHub

Agar saat recruiter mengklik link GitHub dari portofolio atau CV kamu mereka melihat profil yang solid:

- [ ] **Display Name:** `Adhin Hanif Anadi`
- [ ] **Bio:** `Architecture Student & Spatial Designer`
- [ ] **Location:** `Indonesia` *(atau kota studi, mis. `Yogyakarta, Indonesia`)*
- [ ] **Website:** `https://addnif9122003-web.github.io/` *(perbarui lagi jika nanti ganti username)*
- [ ] **Foto Profil:** Gunakan foto potret yang bersih, pencahayaan natural, wajah jelas, dan latar netral (bukan avatar kosong atau foto terlalu gelap).
- [ ] **Pin Repository:** Buka halaman profil GitHub -> *Customize your pins* -> pilih repository `addnif9122003-web.github.io` agar langsung tampil paling atas.

### Panduan 1 Menit: Mengganti Username ke `adhinhanifanadi`

Saat panduan ini dibuat, username **`adhinhanifanadi`** sudah dicek tersedia di GitHub (catatan: ketersediaan bisa berubah jika sewaktu-waktu didaftarkan orang lain). Mengganti username dari `addnif9122003-web` ke `adhinhanifanadi` akan mengubah alamat portofoliomu menjadi jauh lebih rapi dan mudah diingat:

> Lama: `https://addnif9122003-web.github.io/`  
> Baru: **`https://adhinhanifanadi.github.io/`**

Langkah-langkahnya di GitHub web:
1. Login ke GitHub -> klik foto profil kanan atas -> **Settings** -> **Account** -> **Change username**.
2. Ketik **`adhinhanifanadi`**, baca peringatan konfirmasi dari GitHub, lalu konfirmasi perubahan.
3. Buka repository `addnif9122003-web.github.io` -> masuk ke tab **Settings** -> pada kolom **Repository name**, ubah menjadi **`adhinhanifanadi.github.io`**, lalu klik **Rename**.
4. Tunggu 1–2 menit lalu buka `https://adhinhanifanadi.github.io/` untuk memastikan website aktif.
5. Setelah berhasil, **update link lama** di:
   - Bio profil GitHub & `README.md`
   - Metadata/link footer di `index.html` (minta AI bantu dengan 1 prompt)
   - File CV PDF kamu (`assets/cv/Adhin-Hanif-Anadi-CV.pdf`)
   - Profil LinkedIn dan tanda tangan email lamaran magang

*(Catatan: setelah mengganti username di GitHub, link repo lama mungkin tidak redirect selamanya jika username lama dipakai ulang orang lain — jadi selalu bagikan URL yang baru setelah diganti.)*

---

## Bagian 6 — Peta Cepat Bagian yang Perlu Diganti

Semua blok teks contoh dan data pribadi di `index.html` sudah ditandai komentar `<!-- EDIT: ... -->`. Gunakan tabel ini sebagai checklist saat menyiapkan bahan dari slide/PDF/sketsa studionya:

| Bagian / File | Isi Contoh Saat Ini | Bahan Asli yang Perlu Kamu Siapkan |
|---|---|---|
| **Header & Meta SEO** (`index.html`) | Nama, deskripsi singkat, URL `addnif9122003-web.github.io` | Konfirmasi ejaan nama, kalimat ringkas personal, dan URL final (jika sudah ganti username). |
| **Hero (`#top`)** | Headline filosofi desain, status *Open to Architecture Internships*, basis *Indonesia* | Sesuaikan kalimat utama, status ketersediaan (magang / freelance / tugas akhir), dan kota basis. |
| **Selected Work (`#work`)** | 3 kartu: *Teras Baca* (Featured), *Ruang Hening* (WIP), *Timber & Shadow* (WIP) | Pilih 1 proyek terkuat untuk unggulan + 2 proyek lain / eksperimen studio yang ingin ditampilkan jujur. |
| **Metadata Case Study (`#case-study`)** | Tipologi, Lokasi (Yogyakarta), Luas (1,250 m²), Studio IV · 2026, Peran, Software | Data proyek asli dari lembar presentasi atau laporan studio. |
| **`Fig. 01` — Hero Render** (`assets/images/featured-hero.jpg`) | Foto eksterior perpustakaan tropis (contoh) | Ekspor perspektif eksterior terbaik (JPG/WebP, 1400–1800 px, `< 400 KB`). |
| **`01` & `Fig. 02` — Site Analysis** (`assets/images/diagram-site-analysis.svg`) | Analisis site contoh (matahari, angin, bising, akses) | Sketsa/diagram analisis tapak proyek aslimu (bisa diexport SVG atau JPG tajam). |
| **`02` & `Fig. 03` — Concept & Massing** (`assets/images/diagram-massing.svg`) | 4 tahap aksonometri gubahan massa | Urutan transformasi massa dari lahan kosong -> konsep -> bukaan/atap. |
| **`03` & `Fig. 04` — Program, Plan & Section** (`assets/images/diagram-plan-section.svg`) | Tabel luasan ruang + denah lantai dasar & potongan A—A' | Tabel luas ruang asli + denah/potongan bersih yang teksnya tetap terbaca. |
| **`04` & `Fig. 05` — Materiality & Daylight** (`assets/images/featured-courtyard.jpg`) | 4 material swatch (beton, jati, andesit, terakota) + foto ruang baca | Material utama proyekmu (3–4 material khas) + render/foto suasana interior terbaik. |
| **`05` — Reflection & Takeaways** | Refleksi kritis & rencana iterasi desain | 2–3 kalimat jujur: apa yang kamu pelajari, dan apa yang akan diperbaiki bila punya waktu revisi. |
| **Project 02 & 03** (`wip-interior.jpg`, `wip-model.jpg`) | *Ruang Hening* & *Timber & Shadow* | Foto maket fisik, potongan studi, atau render proses dari tugas studio/eksplorasi lain. |
| **About, Process & Tools (`#about`)** | Bio mahasiswa contoh, 4 tahap proses, matriks software | Nama kampus, semester, ketertarikan arsitekturmu, dan daftar software yang benar-benar dikuasai. |
| **Contact (`#contact`) & Footer** | `adhin.hanif@example.com`, `linkedin.com/in/adhin-hanif-anadi`, link GitHub | Email karier asli dan link LinkedIn asli *(tanpa nomor WA/HP & alamat rumah)*. |
| **CV PDF** (`assets/cv/Adhin-Hanif-Anadi-CV.pdf`) | CV placeholder 1 halaman | Ekspor CV aslimu (1 halaman A4, tanpa nomor HP/alamat rumah, `< 2 MB`) dan timpa file dengan nama yang sama. |

---

*Semangat berkarya, Adhin! Mulai dari mengganti 1 proyek terbaikmu dulu — portofolio yang jujur, ringan, dan selesai jauh lebih berharga daripada portofolio sempurna yang tidak pernah terbit.*
