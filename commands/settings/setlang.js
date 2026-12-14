import { setSelfConfig } from "../../utils/SelfKit.js";

export default {
  name: "setlang",
  description: "Change la langue du bot",
  usage: "setlang <code_langue>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const code = String(args[0] || "").toLowerCase();
    if (!/^[a-z]{2}(?:-[a-z]{2})?$/.test(code)) return message.channel.send("> Usage: `setlang <code_langue>` — ex: `fr`, `en-US`");
    setSelfConfig({ language: code });
    return message.channel.send(`> ✅ Langue: \`${code}\``);
  },
};
