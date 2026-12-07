
import { randomUUID } from "node:crypto";
import { getLevels, saveLevels } from "./storage.js";

export function createLevel(data, user) {
  if (!data?.title || !user?.name) {
    throw new Error("Title and user are required");
  }

  const levels = getLevels();

  const level = {
    name: randomUUID(),
    version: 1,
    title: String(data.title).trim(),
    artist: String(data.artist || "Unknown"),
    author: user.name,
    description: String(data.description || ""),
    likeCount: 0,
    likedBy: [],
    createdAt: new Date().toISOString()
  };

  levels.push(level);
  saveLevels(levels);

  return level;
}

export function getLevel(name) {
  return getLevels().find(level => level.name === name) || null;
}

export function likeLevel(name, userId) {
  const levels = getLevels();
  const level = levels.find(item => item.name === name);

  if (!level) return null;

  if (!level.likedBy.includes(userId)) {
    level.likedBy.push(userId);
    level.likeCount++;
  } else {
    level.likedBy = level.likedBy.filter(id => id !== userId);
    level.likeCount--;
  }

  saveLevels(levels);
  return level;
}

export function getPopularLevels() {
  return getLevels().sort(
    (a, b) => b.likeCount - a.likeCount
  ).slice(0, 3);
}
