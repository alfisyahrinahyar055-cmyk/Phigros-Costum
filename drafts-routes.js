
import express from "express";
import { authenticate } from "./auth.js";

import {
  createDraft,
  listUserDrafts,
  getUserDraft,
  updateUserDraft,
  deleteUserDraft,
  submitDraftForReview,
  listDraftReviewQueue,
  approveDraft,
  requestDraftChanges
} from "./drafts.js";

const router = express.Router();

router.use(express.json({ limit: "64kb" }));

// Memeriksa sesi Sonolus.
router.use((req, res, next) => {
  const token = req.get("Sonolus-Session");
  const user = authenticate(token);

  if (!user) {
    return res.status(401).json({
      error: "Authentication required"
    });
  }

  req.user = user;
  next();
});

// Memastikan body berupa objek.
function getBody(req) {
  if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    throw new Error("Invalid request body");
  }

  return req.body;
}

// Mengubah error menjadi respons API.
function handleError(res, error) {
  const message = error.message || "Request failed";

  let status = 400;

  if (
    message.includes("permission") ||
    message.includes("Staff")
  ) {
    status = 403;
  } else if (
    message.includes("not found")
  ) {
    status = 404;
  }

  return res.status(status).json({
    error: message
  });
}

function endpoint(handler) {
  return (req, res) => {
    try {
      handler(req, res);
    } catch (error) {
      handleError(res, error);
    }
  };
}

// GET /api/drafts
// Menampilkan Draft milik pengguna.
router.get("/", endpoint((req, res) => {
  res.json({
    drafts: listUserDrafts(req.user.id)
  });
}));

// POST /api/drafts
// Membuat Draft baru.
router.post("/", endpoint((req, res) => {
  const draft = createDraft(
    req.user.id,
    getBody(req)
  );

  res.status(201).json({ draft });
}));

// GET /api/drafts/review
// Antrean pemeriksaan moderator.
router.get("/review", endpoint((req, res) => {
  res.json({
    drafts: listDraftReviewQueue(req.user.id)
  });
}));

// GET /api/drafts/:draftId
// Membuka Draft milik sendiri.
router.get("/:draftId", endpoint((req, res) => {
  const draft = getUserDraft(
    req.params.draftId,
    req.user.id
  );

  res.json({ draft });
}));

// PATCH /api/drafts/:draftId
// Mengedit Draft.
router.patch("/:draftId", endpoint((req, res) => {
  const draft = updateUserDraft(
    req.params.draftId,
    req.user.id,
    getBody(req)
  );

  res.json({ draft });
}));

// DELETE /api/drafts/:draftId
// Menghapus Draft.
router.delete("/:draftId", endpoint((req, res) => {
  deleteUserDraft(
    req.params.draftId,
    req.user.id
  );

  res.json({
    deleted: true
  });
}));

// POST /api/drafts/:draftId/submit
// Mengirim Draft untuk pemeriksaan.
router.post("/:draftId/submit", endpoint((req, res) => {
  const draft = submitDraftForReview(
    req.params.draftId,
    req.user.id
  );

  res.json({ draft });
}));

// POST /api/drafts/:draftId/approve
// Moderator menyetujui Draft.
router.post("/:draftId/approve", endpoint((req, res) => {
  const body = getBody(req);

  const draft = approveDraft(
    req.params.draftId,
    req.user.id,
    body.note || ""
  );

  res.json({ draft });
}));

// POST /api/drafts/:draftId/request-changes
// Moderator meminta perbaikan.
router.post(
  "/:draftId/request-changes",
  endpoint((req, res) => {
    const body = getBody(req);

    const draft = requestDraftChanges(
      req.params.draftId,
      req.user.id,
      body.reason
    );

    res.json({ draft });
  })
);

export default router;
