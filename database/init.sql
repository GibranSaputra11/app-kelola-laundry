-- TODO: Tulis query SQL kalian di sini (CREATE TABLE & INSERT) untuk inisialisasi database otomatis
-- ============================================================
-- 1. TABEL PELANGGAN
-- Menyimpan identitas orang yang mencuci
-- ============================================================
CREATE TABLE IF NOT EXISTS Pelanggan (
    id_pelanggan INT AUTO_INCREMENT PRIMARY KEY, -- ID unik tiap pelanggan
    nama_pelanggan VARCHAR(100) NOT NULL,        -- Nama lengkap
    no_wa VARCHAR(20),                           -- Nomor WhatsApp untuk notifikasi
    alamat TEXT                                  -- Alamat pelanggan
);

-- ============================================================
-- 2. TABEL DAFTAR HARGA (PAKET LAYANAN)
-- Bagian ini menentukan jenis layanan yang tersedia di laundry
-- ============================================================
CREATE TABLE IF NOT EXISTS Daftar_Harga (
    id_paket INT AUTO_INCREMENT PRIMARY KEY,     -- ID unik tiap paket layanan
    tipe_layanan VARCHAR(50) NOT NULL,           -- Contoh: 'Cuci Kering', 'Setrika', 'Express'
    harga_per_kg INT NOT NULL,                   -- Nominal harga dalam Rupiah
    keterangan TEXT                              -- Catatan tambahan (misal: 'Selesai 1 hari')
);

-- ============================================================
-- 3. TABEL PESANAN
-- Mencatat transaksi masuk, menghubungkan Pelanggan dan Paket
-- ============================================================
CREATE TABLE IF NOT EXISTS Pesanan (
    id_pesanan INT AUTO_INCREMENT PRIMARY KEY,
    id_pelanggan INT,                           -- Relasi ke tabel Pelanggan
    id_paket INT,                               -- Relasi ke tabel Daftar_Harga
    berat DECIMAL(5,2) NOT NULL,                -- Berat barang dalam kg                          
    total_harga INT,                            -- Hasil hitung (berat * harga_per_kg)
    status ENUM('Antri', 'Proses', 'Selesai', 'Diambil') DEFAULT 'Antri',
    tgl_masuk TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    tgl_keluar DATETIME NULL DEFAULT NULL,

    -- Menjaga integritas data:
    FOREIGN KEY (id_pelanggan) REFERENCES Pelanggan(id_pelanggan) ON DELETE CASCADE,
    FOREIGN KEY (id_paket) REFERENCES Daftar_Harga(id_paket) ON DELETE RESTRICT
);

-- ============================================================
-- 4. INSERT DATA AWAL (DEFAULT DATA)
-- Agar saat aplikasi jalan, menu harga sudah ada isinya
-- ============================================================
INSERT IGNORE INTO Daftar_Harga (tipe_layanan, harga_per_kg, keterangan) VALUES 
('Cuci Kering', 6000, 'Cuci dan kering tanpa setrika'),
('Cuci Setrika', 8000, 'Layanan lengkap cuci, kering, dan setrika rapi'),
('Setrika Saja', 5000, 'Hanya jasa setrika per kg'),
('Express (1 Hari)', 12000, 'Layanan cepat selesai dalam 24 jam');