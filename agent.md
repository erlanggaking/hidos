import os

# Define the content of the PRD in Markdown format
prd_content = """# Product Requirements Document (PRD)
**Nama Produk:** Aplikasi Generator Invoice & Surat Jalan  
**Platform:** Web Application (Mobile-Responsive)  
**Deployment:** Vercel  

---

## 1. Tujuan Produk (Product Objective)
Membangun sebuah aplikasi web *standalone* yang efisien untuk menyederhanakan proses pembuatan, penyimpanan, dan pengunduhan dokumen Surat Jalan dan Invoice. Aplikasi ini dirancang agar mudah diakses baik melalui desktop maupun *browser* perangkat *mobile*.

## 2. Target Pengguna (User Roles)
Sistem ini menggunakan arsitektur peran tunggal:
* **Superadmin:** Memiliki akses penuh ke seluruh sistem. Superadmin dapat melakukan input data, men-generate dokumen (Invoice & Surat Jalan), melihat riwayat pembuatan dokumen, dan mengunduh file PDF.

## 3. Ruang Lingkup & Fitur Utama (Core Features)

### A. Modul Input Data (Order Entry)
* Formulir satu halaman (Single Page Form) untuk memasukkan:
    * **Data Klien:** Nama Perusahaan/Individu, Alamat, Tanggal.
    * **Detail Barang:** Nama Barang, Kuantitas, Harga Satuan.
    * Fitur *Add Item* dinamis untuk menambah lebih dari satu jenis barang dalam satu dokumen.

### B. Modul Generator Surat Jalan (Delivery Note)
* Tombol "Generate Surat Jalan" berdasarkan data yang telah diinput.
* **Logika Bisnis:** Dokumen PDF yang dihasilkan **hanya** menampilkan informasi Nama Klien, Alamat, Tanggal, Nama Barang, dan Kuantitas. (Kolom harga tidak disertakan).

### C. Modul Generator Invoice
* Tombol "Generate Invoice" dari form data yang sama.
* **Logika Bisnis:** Dokumen PDF yang dihasilkan menampilkan informasi lengkap: Data Klien, Tanggal, Nama Barang, Kuantitas, Harga Satuan, Sub-total, dan Total Akhir.

### D. Modul Manajemen Dokumen (History & Storage)
* **Tabel Riwayat (Dashboard):** Menampilkan daftar dokumen yang pernah dibuat (Nomor Dokumen, Tipe Dokumen, Nama Klien, Tanggal Pembuatan).
* **Fungsi Download:** Tombol aksi pada masing-masing baris tabel untuk mengunduh ulang (*re-download*) file PDF yang sudah tersimpan di sistem kapan saja tanpa perlu input ulang.

## 4. Alur Pengguna (User Flow)
1. **Akses:** Superadmin membuka URL aplikasi (via Vercel) dari PC atau *smartphone*.
2. **Input:** Superadmin masuk ke menu "Buat Dokumen Baru" dan mengisi detail klien beserta daftar rincian barang.
3. **Aksi:** Superadmin memilih untuk men-generate "Surat Jalan", "Invoice", atau keduanya.
4. **Hasil:** Sistem langsung memproses data tersebut menjadi *layout* PDF.
5. **Penyimpanan & Unduh:** File PDF tersedia untuk langsung di-download ke perangkat (*local storage* HP/PC), dan datanya tersimpan di daftar riwayat untuk kebutuhan masa depan.

## 5. Kebutuhan Teknis (Technical Requirements)
* **Frontend & Routing:** Next.js (React) + Tailwind CSS untuk UI *mobile-responsive*.
* **PDF Generator:** `@react-pdf/renderer` atau `jspdf`.
* **Database:** PostgreSQL serverless (Supabase/Neon) untuk penyimpanan riwayat yang *persistent*.
* **State Management:** Zustand atau React Context.
"""

# Save the content to a .md file
file_name = "PRD_Invoice_Surat_Jalan.md"
with open(file_name, "w", encoding="utf-8") as f:
    f.write(prd_content)

print(f"File {file_name} has been created.")