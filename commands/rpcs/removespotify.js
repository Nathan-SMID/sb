import { loadSpotify, saveSpotify } from "../../utils/RpcPresets.js";

export default {
  name: "removespotify",
  description: "Supprimer un RPC Spotify",
  usage: "removespotify <nom> | removespotify all",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const name = args.join(" ").trim();
    if (!name) return message.channel.send("> Usage: `removespotify <nom> | removespotify all`");

    try {
      const data = loadSpotify();
      if (name.toLowerCase() === "all") {
        data.presets = [];
        data.active = null;
        saveSpotify(data);
        return message.channel.send("> ✅ Tous les RPC Spotify supprimés.");
      }

      const before = data.presets.length;
      data.presets = data.presets.filter(p => p.name.toLowerCase() !== name.toLowerCase());
      if (data.active?.toLowerCase() === name.toLowerCase()) data.active = null;
      if (before === data.presets.length) return message.channel.send("> RPC Spotify introuvable.");
      saveSpotify(data);
      return message.channel.send(`> ✅ RPC Spotify \`${name}\` supprimé.`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
