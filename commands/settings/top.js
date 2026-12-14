import { robApi } from "../../utils/RobKit.js";

export default {
  name: "top",
  description: "Remonter tout en haut",
  usage: "top",
  category: "settings",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    try {
      const response = await robApi(client, "PATCH", `/channels/${message.channel.id}`, { position: 0 });
      if (response.status < 200 || response.status >= 300) throw new Error(`HTTP ${response.status}`);
      return message.channel.send("> ✅ Salon remonté en haut.");
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
