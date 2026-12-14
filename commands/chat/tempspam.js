import { log } from "../../utils/functions.js";

const sessions = new Map();

export default {
  name: "tempspam",
  description: "Spam avec délai et suppression optionnelle",
  usage: "tempspam <délai_ms> [nodelete] <message> | tempspam stop [channel_id]",
  category: "chat",
  cooldown: 5,
  async execute(client, message, args) {
    if ((args[0] || "").toLowerCase() === "stop") {
      const key = args[1] || message.channel.id;
      const int = sessions.get(key);
      if (!int) return message.channel.send("> Aucune session.");
      clearInterval(int);
      sessions.delete(key);
      return message.channel.send("> ⏹️ Tempspam arrêté.");
    }
    const delay = parseInt(args[0], 10);
    if (!delay || delay < 100) return message.channel.send("> Usage: `tempspam <délai_ms> [nodelete] <message>`");
    const noDelete = args[1]?.toLowerCase() === "nodelete";
    const text = args.slice(noDelete ? 2 : 1).join(" ").trim();
    if (!text) return message.channel.send("> Message manquant.");
    const key = message.channel.id;
    if (sessions.has(key)) return message.channel.send("> Déjà actif ici.");
    const int = setInterval(async () => {
      try {
        const m = await message.channel.send(text);
        if (!noDelete) setTimeout(() => m.delete().catch(() => {}), delay);
      } catch (e) { log("tempspam: " + e.message, "warn"); }
    }, delay);
    sessions.set(key, int);
    return message.channel.send(`> ▶️ Tempspam ${delay}ms${noDelete ? " (nodelete)" : ""}.`);
  },
};
