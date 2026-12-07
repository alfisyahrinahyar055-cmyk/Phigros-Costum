
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = process.env.DATA_DIR || "./data";
const LEVELS_FILE = path.join(DATA_DIR, "levels.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");

fs.mkdirSync(DATA_DIR, { recursive: true });

function readJSON(file, fallback = []) {
  try {
    if (!fs.existsSync(file)) {
      fs.writeFileSync(file, JSON.stringify(fallback, null, 2));
    }

    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJSON(file, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export function getLevels() {
  return readJSON(LEVELS_FILE);
}

export function saveLevels(levels) {
  writeJSON(LEVELS_FILE, levels);
}

export function getUsers() {
  return readJSON(USERS_FILE);
}

export function saveUsers(users) {
  writeJSON(USERS_FILE, users);
}
