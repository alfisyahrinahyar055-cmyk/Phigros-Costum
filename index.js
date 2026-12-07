import express from "express";
import { randomUUID } from "node:crypto";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "10mb" }));

const serverInfo = {
  title: "Phigros Custom",
  description: "Community server for custom rhythm game levels.",
  buttons: [
    { type: "authentication" },
    {
      type: "level",
      title: "Levels",
      infoType: "levels"
    }
  ],
  configuration: {
    options: []
  }
};

const levelInfo = {
  creates: [],
  searches: [],
  sections: [
    {
      title: "Community Levels",
      icon: "level",
      itemType: "level",
      items: []
    }
  ]
};

const levels = [];

app.get("/", (req, res) => {
  res.json({
    name: "Phigros Custom",
    status: "online",
    api: "/sonolus/info"
  });
});

app.get("/sonolus/info", (req, res) => {
  res.json(serverInfo);
});

app.get("/sonolus/levels/info", (req, res) => {
  res.json(levelInfo);
});

app.get("/sonolus/levels/list", (req, res) => {
  res.json({
    pageCount: 1,
    items: levels.slice(0, 20)
  });
});

app.get("/sonolus/levels/:name", (req, res) => {
  const level = levels.find(
    item => item.name === req.params.name
  );

  if (!level) {
    return res.status(404).json({
      error: "Level not found"
    });
  }

  res.json({
    item: level,
    description: level.title || "Community level",
    actions: [],
    hasCommunity: false,
    leaderboards: [],
    sections: []
  });
});

app.get("/sonolus/levels/result/info", (req, res) => {
  res.json({ submits: [] });
});

app.use((req, res) => {
  res.status(404).json({
    error: "Endpoint not found"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Phigros Custom running on port ${PORT}`
  );
});
