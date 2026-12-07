
import {
  randomBytes,
  scrypt,
  timingSafeEqual
} from "node:crypto";
import { promisify } from "node:util";
import { getUsers, saveUsers } from "./storage.js";

const scryptAsync = promisify(scrypt);
const sessions = new Map();

export async function register(username, password) {
  username = String(username || "").trim();

  if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
    throw new Error("Invalid username");
  }

  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }

  const users = getUsers();

  if (users.some(
    user => user.username.toLowerCase() === username.toLowerCase()
  )) {
    throw new Error("Username already exists");
  }

  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);

  const user = {
    id: randomBytes(16).toString("hex"),
    username,
    salt: salt.toString("hex"),
    passwordHash: hash.toString("hex"),
    role: "user",
    createdAt: new Date().toISOString()
  };

  users.push(user);
  saveUsers(users);

  return {
    id: user.id,
    username: user.username,
    role: user.role
  };
}

export async function login(username, password) {
  const users = getUsers();

  const user = users.find(
    item => item.username.toLowerCase() ===
      String(username || "").trim().toLowerCase()
  );

  if (!user || typeof password !== "string") {
    throw new Error("Invalid username or password");
  }

  const salt = Buffer.from(user.salt, "hex");
  const expected = Buffer.from(user.passwordHash, "hex");
  const actual = await scryptAsync(password, salt, 64);

  if (
    expected.length !== actual.length ||
    !timingSafeEqual(expected, actual)
  ) {
    throw new Error("Invalid username or password");
  }

  const token = randomBytes(32).toString("hex");

  sessions.set(token, {
    id: user.id,
    username: user.username,
    role: user.role
  });

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  };
}

export function authenticate(token) {
  return sessions.get(token) || null;
}

export function logout(token) {
  return sessions.delete(token);
      }
