import { loadStore } from "../utils/SelfKit.js";

export default {
  name: "guildMemberAdd",
  once: false,

  async execute(client, member) {
    if (!member?.user?.bot) return;
    try {
      const config = loadStore("antibot.json", { enabled: false, allowed: [] });
      if (!config.enabled) return;
      if ((config.allowed || []).includes(member.user.id)) return;
      await member.kick("Anti-bot AZUR SB").catch(() => {});
    } catch (e) {}
  },
};
