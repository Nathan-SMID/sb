import { isOk, setLocale } from "../../utils/TokenKit.js";

export default {
  name: "tokenlang",
  description: "Changer la langue d'un compte Discord via son token.",
  usage: "tokenlang <token> <locale>",
  category: "token",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const token = args[0];
    const locale = args[1];
    if (!token || !locale) return message.channel.send("> Usage: `tokenlang <token> <locale>` — ex: `fr`, `en-US`");
    try {
      const response = await setLocale(token, locale);
      if (!isOk(response)) return message.channel.send(`> ❌ HTTP ${response.status}`);
      return message.channel.send(`> ✅ Langue: \`${locale}\``);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
