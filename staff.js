import { getUsers, saveUsers } from "./storage.js";

export const STAFF_ROLES = [
  "user",
  "staff",
  "admin"
];

export function getUserRole(userId) {
  const user = getUsers().find(item => item.id === userId);
  return user?.role || null;
}

export function isStaff(userId) {
  const role = getUserRole(userId);
  return role === "staff" || role === "admin";
}

export function isAdmin(userId) {
  return getUserRole(userId) === "admin";
}

// Panggil fungsi ini hanya dari route admin
export function setUserRole(userId, newRole) {
  if (!STAFF_ROLES.includes(newRole)) {
    throw new Error("Invalid staff role");
  }

  const users = getUsers();
  const user = users.find(item => item.id === userId);

  if (!user) {
    throw new Error("User not found");
  }

  user.role = newRole;
  saveUsers(users);

  return {
    id: user.id,
    username: user.username,
    role: user.role
  };
}

export function getStaffList() {
  return getUsers()
    .filter(user => user.role === "staff" || user.role === "admin")
    .map(({ id, username, role }) => ({
      id,
      username,
      role
    }));
}

