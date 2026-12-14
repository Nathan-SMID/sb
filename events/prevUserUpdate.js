import { recordDisplay, recordUsername } from "../utils/PrevKit.js";

function displayOf(user) {
  return user?.displayName || user?.globalName || user?.username || "";
}

export default {
  name: "userUpdate",
  once: false,

  async execute(client, oldUser, newUser) {
    if (!newUser?.id) return;
    try {
      if (oldUser?.username && oldUser.username !== newUser.username) {
        recordUsername(newUser.id, oldUser.username);
      }
      const before = displayOf(oldUser);
      const after = displayOf(newUser);
      if (before && before !== after) recordDisplay(newUser.id, before);
    } catch (e) {}
  },
};
