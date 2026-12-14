import { cleanId } from "../../utils/SelfKit.js";
import { addRepeat, removeRepeat } from "../../utils/ToolKit.js";

export default {
  name: "repeat",
  aliases: ["rep"],
  description: "Répète un texte (mode compte ou mode surveillance)",
  usage: "repeat <n> <texte> | repeat <message> [@user] [#salon] | repeat stop",
  category: "text",
  cooldown: 1,

  async execute(client, message, args) {
    if (!args.length) return message.channel.send("❌ Usage : `repeat 3 texte` ou `repeat <message> [@user] [#salon]`");

    if (String(args[0] || "").toLowerCase() === "stop") {
      const removed = removeRepeat(message.channel.id);
      return message.channel.send(removed ? "> ✅ Répétition arrêtée." : "> Aucune répétition active ici.");
    }

    if (/^\d+$/.test(args[0])) {
      const n = Math.min(Math.max(parseInt(args[0], 10) || 1, 1), 50);
      const text = args.slice(1).join(" ");
      if (!text) return message.channel.send("❌ Usage : `repeat 3 texte`");
      return message.channel.send(Array(n).fill(text).join("\n").slice(0, 1900));
    }

    const text = args
      .filter(arg => !message.mentions?.users?.first()?.id?.includes(arg) && !message.mentions?.channels?.first()?.id?.includes(arg))
      .join(" ")
      .replace(/<@!?\d{15,20}>/g, "")
      .replace(/<#\d{15,20}>/g, "")
      .trim()
      .slice(0, 1900);
    if (!text) return message.channel.send("❌ Message manquant.");

    const userMention = message.mentions?.users?.first?.();
    const channelMention = message.mentions?.channels?.first?.();
    const userId = userMention?.id || cleanId(args.find(arg => /^<@!?\d{15,20}>$/.test(arg))) || null;
    const targetChannelId = channelMention?.id || message.channel.id;
    addRepeat(message.channel.id, text, userId, targetChannelId);
    return message.channel.send(`> ✅ Répétition activée${userId ? ` pour <@${userId}>` : ""} dans <#${targetChannelId}>.`);
  },
};
