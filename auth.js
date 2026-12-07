import { randomBytes } from "node:crypto";
import { getUsers, saveUsers } from "./storage.js";

const SESSION_LIFETIME_MS = 30 * 60 * 1000;
const sessions = new Map();

function cleanText(value, maxLength, fallback = "") {
  return String(value ?? fallback).trim().slice(0, maxLength);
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

  sessions.set(token, {
    id: user.id,
    sonolusId: user.sonolusId,
    username: user.username,
    name: user.name,
    role: user.role,
    expiration
  });

  return {
    session: token,
    expiration
  };
}

export function authenticate(token) {
  if (typeof token !== "string" || !token) {
    return null;
  }

  const session = sessions.get(token);

  if (!session) return null;

  if (session.expiration <= Date.now()) {
    sessions.delete(token);
    return null;
  }

  return {
    id: session.id,
    sonolusId: session.sonolusId,
    username: session.username,
    name: session.name,
    role: session.role
  };
}

export function logout(token) {
  if (typeof token !== "string" || !token) {
    return false;
  }

  return sessions.delete(token);
}
