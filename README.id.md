# Lembar Guru · GuruAide

**Lembar Digital Bantuan Penunjang Kinerja Administrasi Guru**

[Buka aplikasi ID](https://guruaide.vercel.app/?lang=id) · [Open in English](https://guruaide.vercel.app/?lang=en) · [Dokumentasi teknis lengkap](README.md)

![Referensi dinding administrasi, versi baju putih](assets/paperwork-wall.jpg)

Data guru, kelas, aturan, dan formulir sering terpisah. Lembar Guru menghubungkannya memakai database graf **Relate by Neo4j**: isi fakta sekali, gunakan ulang di dokumen terkait, telusuri asal kolom, dan lihat informasi yang masih kurang. Gambar ini menggambarkan pengalaman menghadapi administrasi yang ingin kami bantu sederhanakan.

## Contoh yang dapat dicoba

1. Buka **Isi & Hubungkan**, pilih **Coba contoh rekaan**.
2. Form C kekurangan waktu tindak lanjut; Form D juga mewarisi kekurangan itu.
3. Isi waktu sekali, pilih **Periksa Hubungan**.
4. Buka Form D: waktu yang sama muncul dengan penanda **dari C**.
5. Form D tetap membutuhkan kegiatan yang telah dilakukan dan refleksinya. Rencana tidak dianggap sebagai hasil.
6. Tinjau/sunting draf lalu unduh. **Simpan di Perangkat** menyimpan graf; muat ulang untuk mencoba pemulihan.

Form A–D asli terdapat pada [PDF arsip 2023](assets/forms/official-observation-forms-2023.pdf), diambil dari halaman 16–23 lampiran Perdirjen GTK 7607/B.B1/HK.03/2023. Panduan alur resmi yang diperiksa diperbarui 14 Juli 2026; tampilan akun saat ini dapat berbeda.

## Memisahkan data, aturan, dan formulir

- Data contoh: [graph-case.synthetic.json](examples/graph-case.synthetic.json).
- Aturan kelengkapan lembar bantu: [readiness-rules.json](data/readiness-rules.json).
- Pemetaan kolom dan sumber: [form-catalog.json](data/form-catalog.json).
- Query/import bersama: [graph-core.js](graph-core.js).
- Graf sintetis yang dapat diperiksa: [lembarguru-demo.rl](examples/lembarguru-demo.rl), 98 simpul dan 198 relasi.

![Model graf](docs/diagrams/graph-model.svg)

![Alur pengguna](docs/diagrams/user-flow.svg)

[Tonton demo 1:48](https://guruaide.vercel.app/demo.html) · [Unduh MP4](https://guruaide.vercel.app/assets/demo/lembarguru-demo-en.mp4)

## Menjalankan

Node.js 22 atau lebih baru, tanpa akun atau API berbayar.

```sh
npm ci
npm run dev
npm run check
npm run demo:inspect
```

Vercel menyajikan situs statis. Relate WebAssembly menjalankan query di peramban melalui Worker. Graf sesi tersimpan permanen hanya setelah pengguna memilih **Simpan di Perangkat**, melalui OPFS. Berkas native `.rl` terpisah dari format penyimpanan peramban. Ekspor/impor JSON dapat memindahkan fakta kasus dan membangun ulang graf dengan aturan aplikasi.

## Batas dan tujuan belajar

Draf adalah lembar bantu independen, bukan formulir pemerintah yang telah disahkan. Penilaian kepala sekolah tetap diisi pihak berwenang. Alur tunjangan tidak menjanjikan kelayakan atau pencairan dan tidak menganggap Form A–D sebagai bukti bahwa tunjangan pasti dibayar.

Tidak ada kiriman isian ke pemerintah atau model AI. Penyimpanan perangkat tidak dienkripsi; gunakan data rekaan dan hindari NIK, NIP, rekening, kata sandi, serta data murid. Preferensi bahasa dapat disimpan terpisah.

Lihat [tujuan belajar](docs/learning-goals.md), [naskah demo](docs/demo-script.md), dan [daftar penyelesaian](docs/submission-checklist.md). Bantuan AI digunakan dalam pengembangan, penerjemahan dan dokumentasi; aplikasi tidak memakai model AI untuk mengambil keputusan saat dijalankan.

Kode/dokumen asli MIT. Relate Apache-2.0. Referensi pemerintah dan gambar pihak ketiga tidak dilisensikan ulang; [pemberitahuan pihak ketiga](THIRD_PARTY_NOTICES.md).
