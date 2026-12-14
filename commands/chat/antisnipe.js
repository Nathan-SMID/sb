import { loadChat, saveChat } from "../../utils/ChatSettings.js";

export default {
  name: "antisnipe",
  description: "Activer/désactiver l'antisnipe",
  usage: "antisnipe <on|off|texte> [texte]",
  category: "chat",
  cooldown: 2,
  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();
    const data = loadChat();
    if (sub === "on" || sub === "off") {
      data.antisnipe.enabled = sub === "on";
      saveChat(data);
      return message.channel.send(`> antisnipe: **${sub}**`);
    }
    if (sub === "texte" || sub === "text") {
      const txt = args.slice(1).join(" ");
      if (!txt) return message.channel.send("> Usage: `antisnipe texte <texte>`");
      data.antisnipe.text = txt;
      saveChat(data);
      return message.channel.send("> ✅ Texte antisnipe mis à jour.");
    }
    return message.channel.send("> Usage: `antisnipe on|off|texte <texte>`");
  },
};
