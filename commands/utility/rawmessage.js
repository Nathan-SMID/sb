import { fetchTarget } from "./messageinfo.js";

export default {
  name: "rawmessage",
  description: "Affiche le contenu brut d'un message avec ses caractères Markdown",
  aliases: ["rawmsg", "rawtext"],
  usage: "rawmessage [ID] | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const target = (await fetchTarget(message, args)) || message;

    if (!target.content) return message.channel.send("> ⚠️ Ce message n'a pas de contenu texte.");

    const visible = target.content
      .replace(/`/g, "ˋ")
      .replace(/\u200b/g, "␟");

    await message.channel.send(
      `> 🔎 **Brut** — ${target.content.length} caractère(s) • ${target.content.split("\n").length} ligne(s)\n` +
        "```\n" + visible.slice(0, 1700) + "\n```"
    );
  },
};
