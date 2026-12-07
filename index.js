import express from "express";
import { Sonolus } from "@sonolus/express";
import { levelCreates } from "./create.js";

const app = express();
const PORT = process.env.PORT || 3000;

const sonolus = new Sonolus();

sonolus.title = "Phigros Custom";
sonolus.description =
  "Community server for creating and sharing custom levels.";

// Formulir Create Level
sonolus.level.creates = levelCreates;

// Status server
app.get("/", (req, res) => {
  res.json({
    name: "Phigros Custom",
    status: "online"
  });
});

// Router resmi Sonolus
app.use(sonolus.router);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Phigros Custom running on port ${PORT}`);
});
