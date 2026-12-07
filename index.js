import express from "express";
import { Sonolus } from "@sonolus/express";

const app = express();
const PORT = process.env.PORT || 3000;

const sonolus = new Sonolus();

sonolus.title = "Phigros Custom";
sonolus.description =
  "Community server for creating and sharing custom levels.";

app.get("/", (req, res) => {
  res.json({
    name: "Phigros Custom",
    status: "online"
  });
});

// Sonolus API
app.use(sonolus.router);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Phigros Custom running on ${PORT}`);
});
