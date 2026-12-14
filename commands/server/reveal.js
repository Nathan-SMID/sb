import { extractId } from "../../utils/ServerKit.js";
import { robApi } from "../../utils/RobKit.js";

export default {
  name: "reveal",
  description: "Affiche le nom d'un salon à partir de son ID ou de son lien",
  usage: "reveal <ID|lien>",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const id = extractId(args.join(" "));
    if (!id) return message.channel.send("> Usage: `reveal <ID|lien>`");
    try {
      const cached = client.channels.cache.get(id);
      if (cached) return message.channel.send(`> **${cached.name || "salon"}** — \`${id}\` — ${cached.type || "?"}`);
      const response = await robApi(client, "GET", `/channels/${id}`);
      if (response.status < 200 || response.status >= 300) throw new Error(`HTTP ${response.status}`);
      return message.channel.send(`> **${response.data.name || "salon"}** — \`${id}\` — ${response.data.type ?? "?"}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
