import { loadChat, saveChat } from "../../utils/ChatSettings.js";
import { log } from "../../utils/functions.js";

const sessions = new Map(); // channelId -> interval

export default {
  name: "flood",
  description: "Gérer les phrases de flood",
  usage: "flood add|change|list|remove|rmall|start|loop|stop",
  category: "chat",
  cooldown: 3,
  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();
    const data = loadChat();
    data.flood = Array.isArray(data.flood) ? data.flood : [];

    if (sub === "add" || sub === "change") {
      const text = args.slice(1).join(" ");
      if (!text) return message.channel.send("> Usage: `flood add <texte>`");
      data.flood.push(text);
      saveChat(data);
      return message.channel.send("> ✅ Phrase ajoutée.");
    }
    if (sub === "list") {
      return message.channel.send(data.flood.length ? data.flood.map((p, i) => `${i + 1}. ${p}`).join("\n") : "> Aucune phrase.");
    }
    if (sub === "remove" || sub === "rm") {
      const i = parseInt(args[1], 10) - 1;
      if (isNaN(i) || !data.flood[i]) return message.channel.send("> Index invalide.");
      data.flood.splice(i, 1);
      saveChat(data);
      return message.channel.send("> 🗑️ Phrase retirée.");
    }
    if (sub === "rmall") {
      data.flood = [];
      saveChat(data);
      return message.channel.send("> 🗑️ Liste vidée.");
    }
    if (sub === "start" || sub === "loop") {
      if (!data.flood.length) return message.channel.send("> Ajoute d'abord une phrase.");
      const key = message.channel.id;
      if (sessions.has(key)) return message.channel.send("> Déjà actif ici.");
      const int = setInterval(() => {
        const p = data.flood[Math.floor(Math.random() * data.flood.length)];
        message.channel.send(p).catch(e => log("flood: " + e.message, "warn"));
      }, sub === "loop" ? 1500 : 3000);
      sessions.set(key, int);
      return message.channel.send(`> ▶️ Flood ${sub === "loop" ? "en boucle" : "démarré"}.`);
    }
    if (sub === "stop") {
      const int = sessions.get(message.channel.id);
      if (!int) return message.channel.send("> Aucune session ici.");
      clearInterval(int);
      sessions.delete(message.channel.id);
      return message.channel.send("> ⏹️ Flood arrêté.");
    }
    return message.channel.send("> Usage: `flood add|change|list|remove|rmall|start|loop|stop`");
  },
};
