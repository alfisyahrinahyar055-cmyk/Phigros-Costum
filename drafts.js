
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getUsers } from "./storage.js";

const DATA_DIR = process.env.DATA_DIR || "./data";
const DRAFTS_FILE = path.join(DATA_DIR, "drafts.json");

function ensureStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  if (!fs.existsSync(DRAFTS_FILE)) {
    fs.writeFileSync(DRAFTS_FILE, "[]", "utf8");
  }
}

function readDrafts() {
  ensureStore();

  const drafts = JSON.parse(
    fs.readFileSync(DRAFTS_FILE, "utf8")
  );

  if (!Array.isArray(drafts)) {
    throw new Error("Draft storage is invalid");
  }

  return drafts;
}

function writeDrafts(drafts) {
  ensureStore();

  const temporaryFile =
    `${DRAFTS_FILE}.${process.pid}.${randomUUID()}.tmp`;

  fs.writeFileSync(
    temporaryFile,
    JSON.stringify(drafts, null, 2),
    {
      encoding: "utf8",
      mode: 0o600
    }
  );

  try {
    fs.renameSync(temporaryFile, DRAFTS_FILE);
  } catch (error) {
    if (fs.existsSync(temporaryFile)) {
      fs.rmSync(temporaryFile, { force: true });
    }

    throw error;
  }
}

function requireId(value, fieldName) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${fieldName} is required`);
  }

  return value.trim();
}

function cleanText(
  value,
  fieldName,
  maxLength,
  required = false
) {
  if (value === undefined || value === null) {
    if (required) {
      throw new Error(`${fieldName} is required`);
    }

    return "";
  }

  if (typeof value !== "string") {
    throw new Error(`${fieldName} must be text`);
  }

  const result = value.trim();

  if (required && !result) {
    throw new Error(`${fieldName} is required`);
  }

  if (result.length > maxLength) {
    throw new Error(
      `${fieldName} must be at most ${maxLength} characters`
    );
  }

  return result;
}

function findOwnedDraft(drafts, draftId, ownerId) {
  const draft = drafts.find(
    item => item.id === draftId
  );

  if (!draft) {
    throw new Error("Draft not found");
  }

  if (draft.ownerId !== ownerId) {
    throw new Error(
      "You do not have permission to access this draft"
    );
  }

  return draft;
}

function requireStaff(actorId) {
  const user = getUsers().find(
    item => item.id === actorId
  );

  if (!user || !["staff", "admin"].includes(user.role)) {
    throw new Error("Staff permission required");
  }

  return user;
}

// Membuat draft pribadi.
export function createDraft(ownerId, input = {}) {
  ownerId = requireId(ownerId, "ownerId");

  const draft = {
    id: randomUUID(),
    ownerId,
    type: "level",

    title: cleanText(input.title, "title", 100, true),
    artist: cleanText(input.artist, "artist", 100),
    description: cleanText(
      input.description,
      "description",
      2000
    ),
    level: cleanText(input.level, "level", 32),
    engine: cleanText(input.engine, "engine", 120),

    assetHashes: Array.isArray(input.assetHashes)
      ? input.assetHashes
          .filter(
            value =>
              typeof value === "string" &&
              value.length <= 128
          )
          .slice(0, 20)
      : [],

    status: "draft",
    review: null,

    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    submittedAt: null
  };

  const drafts = readDrafts();
  drafts.push(draft);
  writeDrafts(drafts);

  return { ...draft };
}

// Menampilkan hanya draft milik pengguna.
export function listUserDrafts(ownerId) {
  ownerId = requireId(ownerId, "ownerId");

  return readDrafts()
    .filter(draft => draft.ownerId === ownerId)
    .sort(
      (a, b) =>
        b.updatedAt.localeCompare(a.updatedAt)
    )
    .map(draft => ({ ...draft }));
}

// Membuka draft dengan pemeriksaan kepemilikan.
export function getUserDraft(draftId, ownerId) {
  draftId = requireId(draftId, "draftId");
  ownerId = requireId(ownerId, "ownerId");

  const draft = findOwnedDraft(
    readDrafts(),
    draftId,
    ownerId
  );

  return { ...draft };
}

// Mengedit draft.
export function updateUserDraft(
  draftId,
  ownerId,
  input = {}
) {
  draftId = requireId(draftId, "draftId");
  ownerId = requireId(ownerId, "ownerId");

  const drafts = readDrafts();
  const draft = findOwnedDraft(
    drafts,
    draftId,
    ownerId
  );

  if (
    !["draft", "changes_requested"].includes(
      draft.status
    )
  ) {
    throw new Error(
      "This draft can no longer be edited"
    );
  }

  if (Object.hasOwn(input, "title")) {
    draft.title = cleanText(
      input.title,
      "title",
      100,
      true
    );
  }

  if (Object.hasOwn(input, "artist")) {
    draft.artist = cleanText(
      input.artist,
      "artist",
      100
    );
  }

  if (Object.hasOwn(input, "description")) {
    draft.description = cleanText(
      input.description,
      "description",
      2000
    );
  }

  if (Object.hasOwn(input, "level")) {
    draft.level = cleanText(
      input.level,
      "level",
      32
    );
  }

  if (Object.hasOwn(input, "engine")) {
    draft.engine = cleanText(
      input.engine,
      "engine",
      120
    );
  }

  if (Object.hasOwn(input, "assetHashes")) {
    if (!Array.isArray(input.assetHashes)) {
      throw new Error("assetHashes must be an array");
    }

    draft.assetHashes = input.assetHashes
      .filter(
        value =>
          typeof value === "string" &&
          value.length <= 128
      )
      .slice(0, 20);
  }

  draft.status = "draft";
  draft.review = null;
  draft.updatedAt = new Date().toISOString();

  writeDrafts(drafts);

  return { ...draft };
}

// Menghapus draft milik sendiri.
export function deleteUserDraft(draftId, ownerId) {
  draftId = requireId(draftId, "draftId");
  ownerId = requireId(ownerId, "ownerId");

  const drafts = readDrafts();

  findOwnedDraft(drafts, draftId, ownerId);

  writeDrafts(
    drafts.filter(draft => draft.id !== draftId)
  );

  return true;
}

// Mengirim draft ke antrean moderator.
export function submitDraftForReview(
  draftId,
  ownerId
) {
  draftId = requireId(draftId, "draftId");
  ownerId = requireId(ownerId, "ownerId");

  const drafts = readDrafts();
  const draft = findOwnedDraft(
    drafts,
    draftId,
    ownerId
  );

  if (
    !["draft", "changes_requested"].includes(
      draft.status
    )
  ) {
    throw new Error(
      "This draft is not eligible for review"
    );
  }

  if (!draft.title) {
    throw new Error(
      "A title is required before review"
    );
  }

  draft.status = "pending_review";
  draft.review = null;
  draft.submittedAt = new Date().toISOString();
  draft.updatedAt = draft.submittedAt;

  writeDrafts(drafts);

  return { ...draft };
}

// Antrean hanya bisa dibaca moderator/admin.
export function listDraftReviewQueue(actorId) {
  requireStaff(requireId(actorId, "actorId"));

  return readDrafts()
    .filter(
      draft => draft.status === "pending_review"
    )
    .sort(
      (a, b) =>
        a.submittedAt.localeCompare(b.submittedAt)
    )
    .map(draft => ({ ...draft }));
}

// Moderator menyetujui draft.
export function approveDraft(
  draftId,
  actorId,
  note = ""
) {
  draftId = requireId(draftId, "draftId");

  const reviewer = requireStaff(
    requireId(actorId, "actorId")
  );

  const drafts = readDrafts();
  const draft = drafts.find(
    item => item.id === draftId
  );

  if (!draft) {
    throw new Error("Draft not found");
  }

  if (draft.status !== "pending_review") {
    throw new Error(
      "Draft is not waiting for review"
    );
  }

  draft.status = "approved";

  draft.review = {
    reviewerId: reviewer.id,
    note: cleanText(note, "note", 1000),
    reviewedAt: new Date().toISOString()
  };

  draft.updatedAt = draft.review.reviewedAt;

  writeDrafts(drafts);

  return { ...draft };
}

// Moderator meminta pemilik memperbaiki draft.
export function requestDraftChanges(
  draftId,
  actorId,
  reason
) {
  draftId = requireId(draftId, "draftId");

  const reviewer = requireStaff(
    requireId(actorId, "actorId")
  );

  const drafts = readDrafts();
  const draft = drafts.find(
    item => item.id === draftId
  );

  if (!draft) {
    throw new Error("Draft not found");
  }

  if (draft.status !== "pending_review") {
    throw new Error(
      "Draft is not waiting for review"
    );
  }

  draft.status = "changes_requested";

  draft.review = {
    reviewerId: reviewer.id,
    note: cleanText(
      reason,
      "reason",
      1000,
      true
    ),
    reviewedAt: new Date().toISOString()
  };

  draft.updatedAt = draft.review.reviewedAt;

  writeDrafts(drafts);

  return { ...draft };
}
