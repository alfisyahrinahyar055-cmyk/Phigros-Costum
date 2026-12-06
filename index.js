import express from "express";
import path from "node:path";
import fs from "node:fs";
import { Sonolus } from "@sonolus/express";

const app = express();
const PORT = process.env.PORT || 3000;

// Alamat server Railway
const publicDomain = process.env.RAILWAY_PUBLIC_DOMAIN;

const address =
  process.env.SONOLUS_ADDRESS ||
  (publicDomain ? `https://${publicDomain}` : undefined);

// Membuat server Sonolus
const sonolus = new Sonolus(
  address ? { address } : {}
);

// Identitas server
sonolus.title = "Phigros Costum";
sonolus.description =
  "Custom Phigros charts server for Sonolus.";

// Lokasi paket Sonolus
const packDir =
  process.env.SONOLUS_PACK_DIR ||
  path.join(process.cwd(), "pack");

// Memuat paket jika tersedia
if (fs.existsSync(path.join(packDir, "db.json"))) {
  try {
    sonolus.load(packDir);
    console.log("Sonolus pack berhasil dimuat.");
  } catch (error) {
    console.error("Gagal memuat Sonolus pack:", error);
    process.exit(1);
  }
} else {
  console.log(
    "Belum ada pack. Server berjalan tanpa level."
  );
}

// Halaman utama
app.get("/", (_req, res) => {
  res.send(`
    <h1>Phigros Costum</h1>
    <p>Sonolus server is running.</p>
  `);
});

// Pemeriksaan server
app.get("/health", (_req, res) => {
  res.json({
    status: "online",
    server: "Phigros Costum"
  });
});

// Mengaktifkan router Sonolus
app.use(sonolus.router);

// Menjalankan server
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Phigros Costum berjalan di port ${PORT}`
  );
});
