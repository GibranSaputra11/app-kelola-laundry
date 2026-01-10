// TODO: Definisikan semua jalur (Route) aplikasi kalian disini (GET, POST, PUT, DELETE)
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// --- 1. LANDING PAGE (INFO PAKET) ---
router.get("/", async (req, res) => {
    try {
        const [packages] = await db.query("SELECT * FROM Daftar_Harga");
        res.render("index", { packages });
    } catch (err) {
        res.status(500).send("Gagal memuat halaman utama.");
    }
});

// --- 2. DAFTAR PESANAN (READ) ---
router.get("/daftar", async (req, res) => {
    try {
        const query = `
            SELECT p.*, pl.nama_pelanggan, dh.tipe_layanan 
            FROM Pesanan p
            JOIN Pelanggan pl ON p.id_pelanggan = pl.id_pelanggan
            JOIN Daftar_Harga dh ON p.id_paket = dh.id_paket
            ORDER BY p.tgl_masuk DESC`;
        const [orders] = await db.query(query);
        res.render("daftar", { orders });
    } catch (err) {
        res.status(500).send("Gagal memuat daftar pesanan.");
    }
});

// --- 3. TAMBAH PESANAN (CREATE - DUAL INSERT) ---
router.get("/add", async (req, res) => {
    const [packages] = await db.query("SELECT * FROM Daftar_Harga");
    res.render("add", { packages });
});

router.post("/add", async (req, res) => {
    const { nama, wa, alamat, id_paket, berat } = req.body;
    try {
        const [resPel] = await db.query("INSERT INTO Pelanggan (nama_pelanggan, no_wa, alamat) VALUES (?, ?, ?)", [nama, wa, alamat]);
        const id_pelanggan = resPel.insertId;

        const [paket] = await db.query("SELECT harga_per_kg FROM Daftar_Harga WHERE id_paket = ?", [id_paket]);
        const total_harga = berat * paket[0].harga_per_kg;

        // MASUKKAN BERAT KE DALAM QUERY INSERT
        const [resPes] = await db.query(
            "INSERT INTO Pesanan (id_pelanggan, id_paket, berat, total_harga, status) VALUES (?, ?, ?, ?, 'Antri')", 
            [id_pelanggan, id_paket, berat, total_harga]
        );

        res.redirect(`/nota/${resPes.insertId}`);
    } catch (err) {
        res.status(500).send("Gagal menyimpan data.");
    }
});

// --- HALAMAN TAMPILAN NOTA ---
// --- HALAMAN TAMPILAN NOTA (PRO) ---
router.get("/nota/:id", async (req, res) => {
    try {
        const query = `
            SELECT 
                p.*, 
                pl.nama_pelanggan, 
                pl.no_wa, 
                pl.alamat, -- PASTIKAN KOLOM INI ADA DI SINI
                dh.tipe_layanan, 
                dh.harga_per_kg 
            FROM Pesanan p
            JOIN Pelanggan pl ON p.id_pelanggan = pl.id_pelanggan
            JOIN Daftar_Harga dh ON p.id_paket = dh.id_paket
            WHERE p.id_pesanan = ?`;
            
        const [order] = await db.query(query, [req.params.id]);
        
        if (order.length > 0) {
            res.render("nota", { order: order[0] });
        } else {
            res.status(404).send("Nota tidak ditemukan.");
        }
    } catch (err) {
        res.status(500).send("Error memuat nota.");
    }
});

// --- UPDATE STATUS TAHAPAN (Antri/Proses/Selesai) ---
router.post("/update-status-laundry/:id", async (req, res) => {
    const { status_baru } = req.body;
    try {
        await db.query("UPDATE Pesanan SET status = ? WHERE id_pesanan = ?", [status_baru, req.params.id]);
        res.redirect("/daftar");
    } catch (err) {
        res.status(500).send("Gagal update tahapan");
    }
});

// --- UPDATE STATUS FINAL (Diambil + Tanggal Keluar) ---
router.post("/ambil-pesanan/:id", async (req, res) => {
    try {
        // Status berubah jadi 'Diambil' dan tgl_keluar otomatis terisi waktu sekarang
        await db.query(
            "UPDATE Pesanan SET status = 'Diambil', tgl_keluar = NOW() WHERE id_pesanan = ?",
            [req.params.id]
        );
        res.redirect("/daftar");
    } catch (err) {
        res.status(500).send("Gagal proses pengambilan");
    }
});

// --- FITUR DELETE (Syarat CRUD) ---
router.post("/delete/:id", async (req, res) => {
    try {
        await db.query("DELETE FROM Pesanan WHERE id_pesanan = ?", [req.params.id]);
        res.redirect("/daftar"); // Segarkan halaman monitoring
    } catch (err) {
        console.error("Error Hapus:", err);
        res.status(500).send("Gagal menghapus data transaksi.");
    }
});

module.exports = router;