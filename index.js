
import express from "express";
import path from "node:path";
import fs from "node:fs";
import { Sonolus } from "@sonolus/express";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Alamat server Railway
const publicDomain = process.env.RAILWAY_PUBLIC_DOMAIN;
const address =
  process.env.SONOLUS_ADDRESS ||
  (publicDomain ? `https://${publicDomain}` : undefined);

// Server Sonolus
const sonolus = new Sonolus(
  address ? { address } : {}
);

sonolus.title = "Phigros Costum";
sonolus.description =
  "Phigros Costum - Custom Sonolus Level Server";

// Penyimpanan data
const dataDir =
  process.env.DATA_DIR ||
  path.join(process.cwd(), "data");

fs.mkdirSync(dataDir, { recursive: true });

// Memuat paket Sonolus jika tersedia
const packDir =
  process.env.SONOLUS_PACK_DIR ||
  path.join(process.cwd(), "pack");

if (fs.existsSync(path.join(packDir, "db.json"))) {
  try {
    sonolus.load(packDir);
    console.log("Sonolus pack berhasil dimuat.");
  } catch (error) {
    console.error("Gagal memuat Sonolus pack:", error);
    process.exit(1);
  }
} else {
  console.log("Paket level belum tersedia.");
}

// Website utama
app.get("/", (_req, res) => {
  res.type("html").send(`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Phigros Costum</title>
<style>
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  font-family: Arial, sans-serif;
  color: #f5f3ff;
  background: #080b19;
}
header {
  padding: 22px;
  background: #10152c;
  border-bottom: 1px solid #343b72;
}
.logo {
  color: #9c8cff;
  font-size: 25px;
  font-weight: bold;
}
nav {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  margin-top: 18px;
}
nav a {
  color: #c9c4ff;
  text-decoration: none;
}
.hero {
  padding: 55px 22px;
  text-align: center;
  background: linear-gradient(135deg, #171c45, #32195a, #10152c);
}
.hero h1 {
  font-size: 36px;
  margin-bottom: 12px;
}
.hero p {
  color: #c7c5e9;
  line-height: 1.6;
}
.container {
  max-width: 1050px;
  margin: auto;
  padding: 28px 20px;
}
.section-title {
  color: #a99aff;
  margin-bottom: 18px;
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 16px;
}
.card {
  padding: 22px;
  border: 1px solid #373d76;
  border-radius: 15px;
  background: #121831;
}
.card h3 {
  color: #b8aaff;
}
.card p {
  color: #c1c4dc;
  line-height: 1.5;
}
.status {
  display: inline-block;
  padding: 7px 12px;
  border-radius: 20px;
  background: #24345a;
  color: #a9d6ff;
  font-size: 13px;
}
footer {
  text-align: center;
  padding: 25px;
  color: #9298b9;
  border-top: 1px solid #30365d;
}
</style>
</head>
<body>

<header>
  <div class="logo">PHIGROS COSTUM</div>
  <nav>
    <a href="#home">Beranda</a>
    <a href="#create">Create Level</a>
    <a href="#levels">Level</a>
    <a href="#staff">Staff</a>
    <a href="#ranking">Ranking</a>
  </nav>
</header>

<section class="hero" id="home">
  <h1>Phigros Costum</h1>
  <p>Custom rhythm game level server for Sonolus.</p>
  <span class="status">Website Foundation</span>
</section>

<main class="container">
  <h2 class="section-title">Server Dashboard</h2>

  <div class="cards">
    <section class="card" id="create">
      <h3>Create Level</h3>
      <p>Tempat pengembangan dan pengelolaan level custom.</p>
      <span class="status">Segera hadir</span>
    </section>

    <section class="card" id="levels">
      <h3>Level List</h3>
      <p>Daftar level yang nantinya tersedia di server.</p>
      <span class="status">Menunggu level</span>
    </section>

    <section class="card" id="staff">
      <h3>Staff</h3>
      <p>Area pengelolaan Admin, Moderator, dan Reviewer.</p>
      <span class="status">Segera hadir</span>
    </section>

    <section class="card" id="ranking">
      <h3>Top 3 Ranking</h3>
      <p>Peringkat level berdasarkan jumlah Like.</p>
      <span class="status">Segera hadir</span>
    </section>
  </div>
</main>

<footer>
  Phigros Costum © 2026
  <br>
  Custom Sonolus Community Server
</footer>

</body>
</html>`);
});

// Pemeriksaan server
app.get("/health", (_req, res) => {
  res.json({
    status: "online",
    server: "Phigros Costum"
  });
});

// Router Sonolus
app.use(sonolus.router);

// Menjalankan aplikasi
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Phigros Costum berjalan di port ${PORT}`);
});
