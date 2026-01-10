// TODO: Buat koneksi pool MySQL disini menggunakan Environment Variable (process.env)
require("dotenv").config(); 
const mysql = require("mysql2/promise");

// Koneksi Pool (Lebih stabil untuk banyak request)
const db = mysql.createPool({
  host: process.env.DB_HOST || "db_service", // <--- WAJIB: Sesuai nama di docker-compose
  user: process.env.DB_USER || "laundry_user",
  password: process.env.DB_PASS || "12345678",
  database: process.env.DB_NAME || "kelola_laundry",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Cek koneksi untuk log di Docker
db.getConnection()
  .then((connection) => {
    console.log("✅ Database Kelompok D8 Terhubung!");
    connection.release();
  })
  .catch((err) => {
    console.error("❌ Database gagal konek:", err.message);
  });

module.exports = db;