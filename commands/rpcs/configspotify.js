import {
  loadSpotify,
  saveSpotify,
  findSpotify,
  defaultSpotify,
  applySpotifyConfig,
  durationMs,
} from "../../utils/RpcPresets.js";

const FIELDS = "name|title|artist|album|image|duration|freeze";

export default {
  name: "configspotify",
  description: "Configurer le RPC Spotify actif",
  usage: `configspotify <${FIELDS}> <valeur>`,
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const field = String(args[0] || "").toLowerCase();
    const value = args.slice(1).join(" ").trim();
    if (!value) return message.channel.send(`> Usage: \`configspotify <${FIELDS}> <valeur>\``);

    try {
      const data = loadSpotify();
      let preset = findSpotify(data.active) || data.presets[0] || defaultSpotify();
      if (!findSpotify(preset.name)) {
        data.presets.push(preset);
        data.active = preset.name;
      }

      switch (field) {
        case "name":
          preset.name = value;
          data.active = value;
          break;
        case "title":
          preset.title = value;
          preset.activity.details = value;
          preset.activity.assets.large_text = preset.album || value;
          break;
        case "artist":
          preset.artist = value;
          preset.activity.state = preset.album ? `${value} — ${preset.album}` : value;
          break;
        case "album":
          preset.album = value;
          preset.activity.state = `${preset.artist} — ${value}`;
          preset.activity.assets.large_text = value;
          break;
        case "image":
          preset.image_url = value;
          preset.activity.assets.large_image = value;
          break;
        case "duration": {
          const ms = durationMs(value);
          const start = preset.activity.timestamps?.start || Date.now();
          preset.activity.timestamps = { start, end: start + ms };
          break;
        }
        case "freeze":
          preset.freeze = value;
          preset.activity.timestamps = { start: Date.now() + durationMs(value), end: null };
          break;
        default: return message.channel.send(`> Champ inconnu. Champs: \`${FIELDS}\``);
      }

      saveSpotify(data);
      await applySpotifyConfig(client, preset);
      return message.channel.send(`> ✅ \`${field}\` mis à jour: ${value}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
