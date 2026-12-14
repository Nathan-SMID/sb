import { getSelfConfig, setSelfConfig } from "../../utils/SelfKit.js";

export default {
  name: "theme",
  description: "Modifier le theme du menu d'aide",
  usage: "theme <nom>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const name = args.join(" ").trim();
    if (!name) return message.channel.send(`> Thème actuel: \`${getSelfConfig().theme}\``);
    setSelfConfig({ theme: name });
    return message.channel.send(`> ✅ Thème: \`${name}\``);
  },
};
