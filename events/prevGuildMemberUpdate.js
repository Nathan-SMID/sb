import { recordServerName } from "../utils/PrevKit.js";

export default {
  name: "guildMemberUpdate",
  once: false,

  async execute(client, oldMember, newMember) {
    try {
      if (oldMember?.nickname === newMember?.nickname) return;
      if (!oldMember?.nickname) return;
      const userId = newMember?.user?.id || newMember?.id;
      const guildId = newMember?.guild?.id;
      if (userId && guildId) recordServerName(userId, guildId, oldMember.nickname);
    } catch (e) {}
  },
};
