import express from "express";
import { Sonolus } from "@sonolus/express";

import { levelCreates } from "./create.js";
import {
  authenticate,
  authenticateSonolusUser
} from "./auth.js";
import draftsRouter from "./drafts-routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

const serverAddress = (
  process.env.SONOLUS_SERVER_URL ||
  (
    process.env.RAILWAY_PUBLIC_DOMAIN
      ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
      : ""
  )
).trim().replace(/\/+$/, "");

if (!serverAddress) {
  throw new Error(
    "SONOLUS_SERVER_URL or RAILWAY_PUBLIC_DOMAIN must be configured"
  );
}

const sonolus = new Sonolus({
  address: serverAddress
});

sonolus.title = "Phigros Custom";
sonolus.description =
  "Community server for creating and sharing custom levels.";

sonolus.level.creates = levelCreates;

sonolus.authenticateHandler = ({ userProfile }) => {
  return authenticateSonolusUser(userProfile);
};

// Perbaikan: izinkan akses awal tanpa sesi,
// tetapi tetap periksa sesi yang sudah diberikan.
sonolus.sessionHandler = ({ session }) => {
  if (!session) return true;

  return authenticate(session) ? true : 401;
};

app.get("/", (req, res) => {
  res.json({
    name: "Phigros Custom",
    status: "online"
  });
});

// API draf pengguna dan pemeriksaan staff
app.use("/api/drafts", draftsRouter);

// Router resmi Sonolus
app.use(sonolus.router);

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Phigros Custom running at ${serverAddress}`
  );
});
