import {
  loadSpotify,
  saveSpotify,
  findSpotify,
  parseCreateSpotifyArgs,
  applySpotifyConfig,
  formatSpotify,
} from "../../utils/RpcPresets.js";

export default {
  name: "spotifyrpc",
  description: "Gère les RPCs Spotify",
  usage: "spotifyrpc <create|list|delete|set> [nom] [titre] [artiste] [album] [durée] [image_url] [freeze_time]",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    try {
      if (sub === "list" || !sub) return message.channel.send(formatSpotify());

      if (sub === "create") {
        const preset = parseCreateSpotifyArgs(args.slice(1));
        if (!preset) return message.channel.send("> Usage: `spotifyrpc create <nom> <titre> <artiste> <album> [freeze <temps> [<duree>]] <image_url>`");
        const data = loadSpotify();
        const existing = findSpotify(preset.name);
        if (existing) Object.assign(existing, preset);
        else data.presets.push({ ...preset, createdAt: new Date().toISOString() });
        data.active = preset.name;
        saveSpotify(data);
        await applySpotifyConfig(client, preset);
        return message.channel.send(`> ✅ RPC Spotify \`${preset.name}\` créé et activé.`);
      }

      if (sub === "delete") {
        const name = args.slice(1).join(" ").trim();
        if (!name) return message.channel.send("> Usage: `spotifyrpc delete <nom>`");
        const data = loadSpotify();
        const before = data.presets.length;
        data.presets = data.presets.filter(p => p.name.toLowerCase() !== name.toLowerCase());
        if (data.active?.toLowerCase() === name.toLowerCase()) data.active = null;
        if (before === data.presets.length) return message.channel.send("> RPC Spotify introuvable.");
        saveSpotify(data);
        return message.channel.send(`> ✅ RPC Spotify \`${name}\` supprimé.`);
      }

      if (sub === "set") {
        const name = args.slice(1).join(" ").trim();
        const preset = findSpotify(name);
        if (!preset) return message.channel.send(["> RPC Spotify introuvable.", formatSpotify()].join("\n"));
        await applySpotifyConfig(client, preset);
        return message.channel.send(`> ✅ RPC Spotify \`${preset.name}\` activé.`);
      }

      return message.channel.send("> Usage: `spotifyrpc <create|list|delete|set> ...`");
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
