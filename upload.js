
import express from "express";
import multer from "multer";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const DATA_DIR = process.env.DATA_DIR || "./data";
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

const pendingUploads = new Map();

const storage = multer.memoryStorage();

const uploader = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 20
  }
});

export const uploadMiddleware = uploader.array("files", 20);

export function createUploadSession(hashes, itemName) {
  const key = crypto.randomBytes(24).toString("hex");

  pendingUploads.set(key, {
    itemName,
    expectedHashes: new Set(hashes),
    receivedHashes: new Set()
  });

  return key;
}

export async function handleLevelUpload(req, res) {
  try {
    const key = req.get("Sonolus-Upload-Key");
    const session = pendingUploads.get(key);

    if (!session) {
      return res.status(401).json({
        message: "Invalid or expired upload key"
      });
    }

    if (!req.files?.length) {
      return res.status(400).json({
        message: "No files uploaded"
      });
    }

    await fs.mkdir(UPLOAD_DIR, { recursive: true });

    for (const file of req.files) {
      const hash = crypto
        .createHash("sha1")
        .update(file.buffer)
        .digest("hex");

      if (!session.expectedHashes.has(hash)) {
        return res.status(400).json({
          message: "Unexpected file hash"
        });
      }

      await fs.writeFile(
        path.join(UPLOAD_DIR, hash),
        file.buffer
      );

      session.receivedHashes.add(hash);
    }

    const complete = [...session.expectedHashes].every(
      hash => session.receivedHashes.has(hash)
    );

    if (!complete) {
      return res.status(400).json({
        message: "Some files are still missing"
      });
    }

    const itemName = session.itemName;
    pendingUploads.delete(key);

    return res.json({
      shouldUpdateInfo: true,
      shouldNavigateToItem: itemName
    });

  } catch (error) {
    console.error("Upload error:", error);

    return res.status(500).json({
      message: "Upload failed"
    });
  }
}
