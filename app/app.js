require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const mainRoutes = require("./routes/index"); // Mengarah ke folder routes

const app = express();

/**
 * PENTING: Di dalam Docker, kita gunakan Port 3000.
 * Port 2584 adalah port 'luar' yang dikelola oleh Nginx.
 */
const PORT = 3000;

// --- VIEW ENGINE SETUP ---
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// --- MIDDLEWARE ---
// Mengatur folder 'public' untuk file CSS, gambar, atau JS client-side
app.use(express.static(path.join(__dirname, "public")));
// Body-parser untuk menangkap data dari form input laundry
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// --- ROUTES ---
// Semua logika CRUD (Pelanggan, Harga, Pesanan) akan ditangani di sini
app.use("/", mainRoutes);

// --- ERROR HANDLING (Opsional tapi Pro) ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Terjadi kesalahan pada server Kelompok D8!');
});

// --- START SERVER ---
app.listen(PORT, () => {
  console.log(`🚀 Server Laundry D8 berjalan di internal port: ${PORT}`);
  console.log(`🔗 Akses publik melalui port: ${process.env.APP_PORT || '2584'}`);
});