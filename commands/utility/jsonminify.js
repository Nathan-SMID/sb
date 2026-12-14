import { codeBlock } from "../../utils/functions.js";

export default {
  name: "jsonminify",
  description: "Minifie du JSON",
  aliases: ["jsoncompact"],
  usage: "jsonminify <json> | (en réponse à un message)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    let raw = args.join(" ");
    if (!raw && message.reference?.messageId) {
      const ref = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
      raw = ref?.content || "";
    }
    raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();

    if (!raw) return message.channel.send("> ❌ Donne du JSON ou réponds à un message.");

    try {
      const parsed = JSON.parse(raw);
      const min = JSON.stringify(parsed);
      await message.channel.send(
        `> 🗜️ **Minifié** (${raw.length} → ${min.length} caractères)\n` + codeBlock(min.slice(0, 1850), "json")
      );
    } catch (error) {
      await message.channel.send(`> ❌ JSON invalide : ${error.message}`);
    }
  },
};
