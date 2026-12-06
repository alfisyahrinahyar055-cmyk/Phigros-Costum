
import express from "express";
import { Sonolus } from "@sonolus/express";

const app = express();
const PORT = process.env.PORT || 3000;

const sonolus = new Sonolus();

sonolus.title = "Phigros Costum";
sonolus.description =
  "Server Sonolus bertema Phigros dengan tampilan biru.";

sonolus.serverInfoHandler = () => ({
  title: "Phigros Costum",
  description:
    "Selamat datang di Phigros Costum!",
  buttons: [
    { type: "level", title: "Level" },
    { type: "post", title: "Pengumuman" },
    { type: "level", title: "Acak Level" },
    { type: "playlist", title: "Playlist" },
    { type: "engine", title: "Mesin" },
    { type: "skin", title: "Skin" },
    { type: "background", title: "Background" },
    { type: "effect", title: "Effect" },
    { type: "particle", title: "Particle" },
    { type: "replay", title: "Replay" },
    { type: "room", title: "Room" },
    { type: "user", title: "User" },
    { type: "level", title: "Pertinjauan" }
  ],
  configuration: []
});

app.use(sonolus.router);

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
        main { padding: 70px 20px; }
        h1 { color: #54c8ff; }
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

app.listen(PORT, () => {
  console.log(
    `Phigros Costum berjalan di port ${PORT}`
  );
});
