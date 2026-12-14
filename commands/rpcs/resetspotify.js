import { defaultSpotify, applySpotifyConfig } from "../../utils/RpcPresets.js";

export default {
  name: "resetspotify",
  description: "Remettre le RPC Spotify par défaut",
  usage: "resetspotify",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    try {
      const preset = defaultSpotify();
      await applySpotifyConfig(client, preset);
      return message.channel.send("> ✅ RPC Spotify par défaut appliqué.");
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
