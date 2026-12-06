import express from "express";
import { Sonolus } from "@sonolus/express";

// 1. Membuat aplikasi Express
const app = express();
const PORT = process.env.PORT || 3000;

// 2. Membuat server Sonolus
const sonolus = new Sonolus();

sonolus.title = "Phigros Costum";
sonolus.description =
  "Server Sonolus bertema Phigros dengan tampilan biru neon.";

// 3. Informasi utama server Sonolus
sonolus.serverInfoHandler = () => ({
  title: "Phigros Costum",
  description:
    "Selamat datang di Phigros Costum! Nikmati koleksi level dan konten custom.",
  buttons: [
    { type: "post" },
    { type: "playlist" },
    { type: "level" },
    { type: "engine" },
    { type: "skin" },
    { type: "background" },
    { type: "effect" },
    { type: "particle" },
    { type: "replay" }
  ],
  configuration: {
    options: []
  }
});

// 4. Mengaktifkan router Sonolus
app.use(sonolus.router);

// 5. Halaman utama Phigros Costum
app.get("/", (_req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport"
        content="width=device-width, initial-scale=1">
      <title>Phigros Costum</title>

      <style>
        body {
          margin: 0;
          background: #071a35;
          color: white;
          font-family: Arial, sans-serif;
          text-align: center;
        }

        main {
          padding: 70px 20px;
        }

        h1 {
          color: #54c8ff;
          text-shadow: 0 0 15px #168cff;
        }

        p {
          color: #d6eaff;
        }
      </style>
    </head>

    <body>
      <main>
        <h1>PHIGROS COSTUM</h1>
        <p>Custom Sonolus Server</p>
        <p>Welcome to Phigros Costum!</p>
      </main>
    </body>
    </html>
  `);
});

// 6. Menjalankan server
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Phigros Costum berjalan di port ${PORT}`
  );
});
