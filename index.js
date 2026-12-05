import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Phigros Costum Server Online");
});

app.get("/sonolus/info", (req, res) => {
  res.json({
    title: "Phigros Costum",
    description: "Blue Phigros Custom Server",
    buttons: [
      { type: "level" },
      { type: "playlist" },
      { type: "engine" },
      { type: "skin" }
    ],
    configuration: { options: [] }
  });
});

const types = ["posts", "playlists", "levels", "skins", "backgrounds", "effects", "particles", "engines", "replays"];

app.get("/sonolus/:type/info", (req, res) => {
  if (!types.includes(req.params.type)) return res.status(404).json({});
  res.json({ sections: [] });
});

app.get("/sonolus/:type/list", (req, res) => {
  if (!types.includes(req.params.type)) return res.status(404).json({});
  res.json({ pageCount: 0, items: [] });
});

app.listen(PORT, () => console.log("Phigros Costum running on " + PORT));
