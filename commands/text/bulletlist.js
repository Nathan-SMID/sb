import { getText } from "../../utils/TextInput.js";

export default {
  name: "bulletlist",
  description: "Transforme des lignes en liste à puces",
  aliases: ["puces", "ul"],
  usage: "bulletlist ligne1 | ligne2 | ...",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const text = await getText(message, args);
    if (!text) return message.channel.send(`❌ Usage : \`${client.prefix}bulletlist a | b | c\``);

    const items = text
      .split(/\n|\s*\|\s*/)
      .map(s => s.replace(/^[-*•]\s*/, "").trim())
      .filter(Boolean);

    if (!items.length) return message.channel.send("> ❌ Aucun élément à lister.");

    await message.channel.send(items.map(i => `• ${i}`).join("\n").slice(0, 1900));
  },
};
