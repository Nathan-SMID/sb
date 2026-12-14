import { setSelfConfig } from "../../utils/SelfKit.js";

export default {
  name: "setwbcolor",
  description: "Définit la couleur hexadécimale des logs webhook",
  usage: "setwbcolor <#HEXCODE>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const color = String(args[0] || "");
    if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)) return message.channel.send("> Usage: `setwbcolor #5865F2`");
    setSelfConfig({ webhookColor: color });
    return message.channel.send(`> ✅ Couleur webhook: \`${color}\``);
  },
};
