import { loadChat, saveChat } from "../../utils/ChatSettings.js";

export default {
  name: "autodeletemsg",
  description: "Suppression auto des messages",
  usage: "autodeletemsg <on/off/duree> [dm|server|both]",
  category: "chat",
  cooldown: 2,
  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();
    const data = loadChat();
    if (sub === "on" || sub === "off") {
      data.autodeletemsg.enabled = sub === "on";
      saveChat(data);
      return message.channel.send(`> auto-delete: **${sub}**`);
    }
    if (sub === "duree" || sub === "duration") {
      const n = parseInt(args[1], 10);
      if (!n || n < 1) return message.channel.send("> Usage: `autodeletemsg duree <secondes>`");
      data.autodeletemsg.duration = n;
      saveChat(data);
      return message.channel.send(`> ⏱️ Durée: \`${n}s\``);
    }
    if (["dm", "server", "both"].includes(sub)) {
      data.autodeletemsg.scope = sub;
      saveChat(data);
      return message.channel.send(`> Portée: **${sub}**`);
    }
    return message.channel.send("> Usage: `autodeletemsg on|off|duree <s>|dm|server|both`");
  },
};
