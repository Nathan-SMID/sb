import { getSelfConfig, setSelfConfig } from "../../utils/SelfKit.js";

export default {
  name: "setprefix2",
  description: "Définir un second prefix (ou off pour désactiver)",
  usage: "setprefix2 <PREFIX|off>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const value = args[0];
    if (!value) return message.channel.send(`> Second prefix: \`${getSelfConfig().prefix2 || "off"}\``);
    const prefix = value.toLowerCase() === "off" ? null : value;
    setSelfConfig({ prefix2: prefix });
    return message.channel.send(prefix ? `> ✅ Second prefix: \`${prefix}\`` : "> ✅ Second prefix désactivé.");
  },
};
