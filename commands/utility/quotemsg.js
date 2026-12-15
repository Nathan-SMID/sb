import { fetchTarget, jumpLink } from "../../utils/MessageTools.js";

export default {
  name: "quotemsg",
  description: "Cite un message par ID ou en réponse",
  aliases: ["msgquote", "quote"],
  usage: "quotemsg [id du message] [texte ajouté]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const target = await fetchTarget(client, message, args);
    if (!target) return message.channel.send("> ⚠️ Message introuvable. Réponds au message ou fournis son ID.");

    const idIndex = args.findIndex((a) => /^\d{15,25}$/.test(a));
    const note = args.filter((_, i) => i !== idIndex).join(" ").trim().slice(0, 300);
    const text = String(target.content || "").replace(/\s+/g, " ").slice(0, 700) || "*média*";
    const link = jumpLink(target.guild?.id || message.guild?.id, target.channel?.id || message.channel.id, target.id);

    await message.channel.send(
      `> 💬 **Citation de ${target.author?.tag || "?"}**\n> ${text}\n> [Aller au message](${link})${note ? `\n> ${note}` : ""}`,
      { allowedMentions: { parse: [] } }
    );
  },
};
