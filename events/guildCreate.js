import { loadAutoleave } from "../utils/ServerKit.js";

export default {
  name: "guildCreate",
  once: false,
  async execute(client, guild) {
    try {
      const config = loadAutoleave();
      if (!config.enabled || config.whitelist.includes(guild.id)) return;
      setTimeout(async () => {
        try {
          if (client.guilds.cache.has(guild.id)) await guild.leave();
        } catch (e) {}
      }, config.delay * 1000);
    } catch (e) {}
  },
};
