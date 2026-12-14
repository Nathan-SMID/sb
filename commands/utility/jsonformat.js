import { codeBlock } from "../../utils/functions.js";

export default {
  name: "jsonformat",
  description: "Formate (indente) du JSON",
  aliases: ["jsonpretty", "jsonprettify"],
  usage: "jsonformat <json> | (en réponse à un message)",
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
    // Retire un éventuel bloc de code
    raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();

    if (!raw) return message.channel.send("> ❌ Donne du JSON ou réponds à un message.");

    try {
      const parsed = JSON.parse(raw);
      const pretty = JSON.stringify(parsed, null, 2);
      await message.channel.send(codeBlock(pretty.slice(0, 1900), "json"));
    } catch (error) {
      await message.channel.send(`> ❌ JSON invalide : ${error.message}`);
    }
  },
};
