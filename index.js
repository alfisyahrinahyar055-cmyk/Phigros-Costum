import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const itemTypes = [
  "posts",
  "playlists",
  "levels",
  "replays",
  "skins",
  "backgrounds",
  "effects",
  "particles",
  "engines",
  "rooms"
];

// Halaman utama server
app.get("/sonolus/info", (req, res) => {
  res.json({
    title: "Phigros Costum",
    description: "Official Phigros Costum Sonolus Server",
    buttons: [
      { type: "engine", title: "Phigros Costum Engine" },
      { type: "level", title: "Levels" },
      { type: "playlist", title: "Playlists" },
      { type: "skin", title: "Skins" },
      { type: "background", title: "Backgrounds" },
      { type: "effect", title: "Effects" },
      { type: "particle", title: "Particles" }
    ],
    configuration: {
      options: []
    }
  });
});

// Informasi setiap kategori
app.get("/sonolus/:type/info", (req, res) => {
  const { type } = req.params;

  if (!itemTypes.includes(type)) {
    return res.status(404).json({ error: "Category not found" });
  }

  res.json({
    title: type,
    sections: []
  });
});

// Daftar item setiap kategori
app.get("/sonolus/:type/list", (req, res) => {
  const { type } = req.params;

  if (!itemTypes.includes(type)) {
    return res.status(404).json({ error: "Category not found" });
  }

  res.json({
    pageCount: 1,
    items: []
  });
});

// Halaman awal
app.get("/", (req, res) => {
  res.json({
    name: "Phigros Costum",
    status: "online",
    message: "Phigros Costum Sonolus Server"
  });
});

app.listen(PORT, () => {
  console.log("Phigros Costum running on port " + PORT);
});
