import { disableEverything } from "../../utils/RpcPresets.js";

export default {
  name: "disablerpc",
  description: "Désactiver tous les RPCs",
  usage: "disablerpc",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    try {
      await disableEverything(client);
      return message.channel.send("> ✅ RPC, Spotify, rotations et hybrid désactivés.");
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
