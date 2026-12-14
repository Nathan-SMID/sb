import {
  applyPreset,
  findSpotify,
  formatSpotify,
  loadSpotify,
  saveSpotify,
} from "../../utils/RpcPresets.js";
import { clearActivity } from "../../utils/RobKit.js";

export default {
  name: "setspotify",
  description: "Activer un RPC Spotify",
  usage: "setspotify <nom|off>",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const name = args.join(" ").trim();
    if (!name) return message.channel.send("> Usage: `setspotify <nom|off>`");

    try {
      if (name.toLowerCase() === "off") {
        const data = loadSpotify();
        data.active = null;
        saveSpotify(data);
        await clearActivity(client);
        return message.channel.send("> ✅ RPC Spotify désactivé.");
      }
      if (!findSpotify(name)) return message.channel.send(["> RPC Spotify introuvable.", formatSpotify()].join("\n"));
      await applyPreset(client, "spotify", name);
      return message.channel.send(`> ✅ RPC Spotify \`${name}\` activé.`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
