import {
  loadSpotify,
  saveSpotify,
  parseCreateSpotifyArgs,
  applySpotifyConfig,
} from "../../utils/RpcPresets.js";

export default {
  name: "createspotify",
  description: "Créer un RPC Spotify",
  usage: "createspotify <nom> <titre> <artiste> <album> [freeze <temps> [<duree>]] <image_url>",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const preset = parseCreateSpotifyArgs(args);
    if (!preset) return message.channel.send("> Usage: `createspotify <nom> <titre> <artiste> <album> [freeze <temps> [<duree>]] <image_url>`");

    try {
      const data = loadSpotify();
      const existing = data.presets.find(p => p.name.toLowerCase() === preset.name.toLowerCase());
      if (existing) Object.assign(existing, preset);
      else data.presets.push({ ...preset, createdAt: new Date().toISOString() });
      data.active = preset.name;
      saveSpotify(data);

      await applySpotifyConfig(client, preset);
      return message.channel.send(`> ✅ RPC Spotify \`${preset.name}\` créé et activé\n> ${preset.title} — ${preset.artist}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
