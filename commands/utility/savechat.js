import fs from "fs";
import path from "path";
import { robApi } from "../../utils/RobKit.js";

export default {
  name: "savechat",
  description: "Enregistre un certain nombre de messages dans un fichier .txt",
  usage: "savechat <messages> [channel_id]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const limit = Math.min(Math.max(parseInt(args[0], 10) || 100, 1), 500);
    const channelId = args[1] || message.channel.id;
    const res = await robApi(client, "GET", `/channels/${channelId}/messages?limit=${Math.min(limit, 100)}`);
    if (res.status < 200 || res.status >= 300) return message.channel.send(`> ❌ HTTP ${res.status}`);
    const messages = Array.isArray(res.data) ? res.data : [];
    const dir = path.join(process.cwd(), "data", "backup", "chat");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${channelId}-${Date.now()}.txt`);
    const lines = messages.reverse().map(m => `[${m.timestamp}] ${m.author?.username}: ${m.content || ""}`);
    fs.writeFileSync(file, lines.join("\n"), "utf8");
    return message.channel.send(`> ✅ Sauvegardé dans \`${path.relative(process.cwd(), file)}\` (${messages.length} messages).`);
  },
};
