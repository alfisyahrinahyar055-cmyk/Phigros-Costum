
import fs from "node:fs";
import path from "node:path";

const STAFF_FILE = path.join(process.cwd(), "staff.json");

export function getStaff() {
  if (!fs.existsSync(STAFF_FILE)) {
    fs.writeFileSync(
      STAFF_FILE,
      JSON.stringify({ owner: "", moderators: [] }, null, 2)
    );
  }

  return JSON.parse(fs.readFileSync(STAFF_FILE, "utf8"));
}

export function saveStaff(data) {
  fs.writeFileSync(STAFF_FILE, JSON.stringify(data, null, 2));
}

export function isOwner(userId) {
  return getStaff().owner === String(userId);
}

export function isModerator(userId) {
  return getStaff().moderators.includes(String(userId));
}

export function canReview(userId) {
  return isOwner(userId) || isModerator(userId);
}

export function addModerator(actorId, targetId) {
  const staff = getStaff();

  if (staff.owner !== String(actorId)) {
    throw new Error("Hanya Owner yang boleh memilih Moderator.");
  }

  const id = String(targetId);

  if (!staff.moderators.includes(id)) {
    staff.moderators.push(id);
  }

  saveStaff(staff);
}

export function removeModerator(actorId, targetId) {
  const staff = getStaff();

  if (staff.owner !== String(actorId)) {
    throw new Error("Hanya Owner yang boleh memberhentikan Moderator.");
  }

  staff.moderators = staff.moderators.filter(
    id => id !== String(targetId)
  );

  saveStaff(staff);
    }
