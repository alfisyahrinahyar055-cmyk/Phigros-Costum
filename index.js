import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.json({
    title: "Phigros Costum",
    description: "Phigros Custom Sonolus Server",
    status: "online"
  });
});

app.listen(PORT, () => {
  console.log("Phigros Costum running on " + PORT);
});
