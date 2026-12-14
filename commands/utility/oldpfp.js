import { loadStore } from "../../utils/SelfKit.js";

const MAX = 20;
const SIZES = [64, 128, 256, 512, 1024, 2048];

export default {
  name: "oldpfp",
  description: "Affiche tes anciennes photos de profil (6 récentes Discord + historique suivi)",
  usage: "oldpfp [nombre]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const limitArg = args.find(arg => /^\d+$/.test(arg));
    const limit = Math.min(Math.max(parseInt(limitArg, 10) || 10, 1), MAX);
    const user = client.user;
    const avatar = user?.avatar;
    const userId = user?.id;
    const lines = [];

    if (avatar && userId) {
      for (const size of SIZES) {
        lines.push(`> Discord ${size}px — https://cdn.discordapp.com/avatars/${userId}/${avatar}.${avatar.startsWith("a_") ? "gif" : "png"}?size=${size}`);
      }
    }

    const history = loadStore("avatar-history.json", { avatars: [] });
    const saved = Array.isArray(history.avatars) ? history.avatars : [];
    for (const entry of saved.slice(-limit).reverse()) {
      const hash = entry.avatar || entry.hash;
      if (!hash || !entry.id) continue;
      lines.push(`> \`${String(entry.date || "").slice(0, 16)}\` — https://cdn.discordapp.com/avatars/${entry.id}/${hash}.${hash.startsWith("a_") ? "gif" : "png"}?size=512`);
    }

    if (!lines.length) return message.channel.send("> Aucune photo de profil disponible.");
    return message.channel.send(lines.slice(0, limit + 6).join("\n").slice(0, 1900));
  },
};
