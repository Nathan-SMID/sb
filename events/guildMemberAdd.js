import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "bienvenue.json");

export default {
  name: "guildMemberAdd",
  once: false,
  async execute(client, member) {
    try {
      if (!fs.existsSync(FILE)) return;
      const cfg = JSON.parse(fs.readFileSync(FILE, "utf8") || "{}");
      if (!cfg.enabled) return;
      const channel = client.channels.cache.get(cfg.channelId) || member.guild?.channels?.cache?.first();
      if (!channel?.send) return;
      const text = (cfg.message || "Bienvenue {user} !").replace(/\{user\}/g, member.toString()).replace(/\{guild\}/g, member.guild.name);
      if (cfg.delay) setTimeout(() => channel.send(text).catch(() => {}), cfg.delay * 1000);
      else await channel.send(text);
    } catch (e) {}
  },
};
