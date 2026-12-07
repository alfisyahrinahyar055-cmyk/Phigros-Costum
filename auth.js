import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getUsers, saveUsers } from "./storage.js";

const DATA_DIR = process.env.DATA_DIR || "./data";
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");
const SESSION_LIFETIME_MS = 30 * 60 * 1000;

function ensureSessionStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  if (!fs.existsSync(SESSIONS_FILE)) {
    fs.writeFileSync(SESSIONS_FILE, "[]", {
      encoding: "utf8",
      mode: 0o600
    });
  }
}

function readSessions() {
  ensureSessionStore();

  const sessions = JSON.parse(
    fs.readFileSync(SESSIONS_FILE, "utf8")
  );

  if (!Array.isArray(sessions)) {
    throw new Error("Session storage is invalid");
  }

  return sessions;
}

function writeSessions(sessions) {
  ensureSessionStore();

  const temporaryFile =
    `${SESSIONS_FILE}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`;

  fs.writeFileSync(
    temporaryFile,
    JSON.stringify(sessions, null, 2),
    {
      encoding: "utf8",
      mode: 0o600
    }
  );

  try {
    fs.renameSync(temporaryFile, SESSIONS_FILE);
  } catch (error) {
    fs.rmSync(temporaryFile, { force: true });
    throw error;
  }
}

function hashToken(token) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

function cleanText(value, maxLength, fallback = "") {
  return String(value ?? fallback)
    .trim()
    .slice(0, maxLength);
}

function findOrCreateUser(profile) {
  if (!profile || typeof profile !== "object") {
    throw new Error("Sonolus user profile is missing");
  }

  const sonolusId = cleanText(profile.id, 128);

  if (!sonolusId) {
    throw new Error("Sonolus user ID is missing");
  }

  const users = getUsers();
  let user = users.find(
    item => item.sonolusId === sonolusId
  );

  const name =
    cleanText(profile.name, 40, "Sonolus User") ||
    "Sonolus User";

  const handle = cleanText(profile.handle, 40);

  if (!user) {
    user = {
      id: randomBytes(16).toString("hex"),
      sonolusId,
      username: handle || name,
      name,
      handle,
      role: "user",
      createdAt: new Date().toISOString()
    };

    users.push(user);
  } else {
    user.name = name;
    user.handle = handle;
    user.username = handle || name;
  }

  user.lastSeenAt = new Date().toISOString();

  saveUsers(users);
  return user;
}

export function authenticateSonolusUser(userProfile) {
  const user = findOrCreateUser(userProfile);
  const token = randomBytes(32).toString("hex");
  const expiration = Date.now() + SESSION_LIFETIME_MS;

  const sessions = readSessions().filter(
    item => item.expiration > Date.now()
  );

  sessions.push({
    tokenHash: hashToken(token),
    userId: user.id,
    sonolusId: user.sonolusId,
    expiration
  });

  writeSessions(sessions);

  return {
    session: token,
    expiration
  };
}

export function authenticate(token) {
  if (typeof token !== "string" || !token) {
    return null;
  }

  const sessions = readSessions();
  const tokenHash = hashToken(token);
  const session = sessions.find(
    item => item.tokenHash === tokenHash
  );

  const now = Date.now();

  if (!session || session.expiration <= now) {
    const activeSessions = sessions.filter(
      item => item.expiration > now
    );

    if (activeSessions.length !== sessions.length) {
      writeSessions(activeSessions);
    }

    return null;
  }

  const user = getUsers().find(
    item => item.id === session.userId
  );

  if (!user) {
    writeSessions(
      sessions.filter(item => item.tokenHash !== tokenHash)
    );

    return null;
  }

  return {
    id: user.id,
    sonolusId: user.sonolusId,
    username: user.username,
    name: user.name,
    role: user.role || "user"
  };
}

export function logout(token) {
  if (typeof token !== "string" || !token) {
    return false;
  }

  const sessions = readSessions();
  const tokenHash = hashToken(token);

  const remaining = sessions.filter(
    item => item.tokenHash !== tokenHash
  );

  if (remaining.length === sessions.length) {
    return false;
  }

  writeSessions(remaining);
  return true;
      }

