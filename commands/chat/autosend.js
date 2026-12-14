import { loadChat, saveChat, refreshAutoSend, stopAutoSend } from "../../utils/AutoSend.js";

export default {
  name: "autosend",
  description: "Envoi automatique de messages",
  usage: "autosend <add|remove|active|disable|del|list|status|unlock> ...",
  category: "chat",
  cooldown: 2,
  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();
    const data = loadChat();
    data.autosend = Array.isArray(data.autosend) ? data.autosend : [];

    if (sub === "add") {
      const channelId = args[1];
      const delay = parseInt(args[3], 10);
      const delArg = args.find(a => a.startsWith("del:"));
      const text = args[2];
      if (!channelId || !text || !delay) return message.channel.send("> Usage: `autosend add <channel_id> <message> <delay_s> [del:<s>]`");
      const id = String(Date.now());
      data.autosend.push({ id, channelId, message: text, delay, deleteAfter: delArg ? parseInt(delArg.slice(4), 10) : 0, active: true });
      saveChat(data);
      refreshAutoSend(client);
      return message.channel.send(`> ✅ Auto-send \`${id}\` créé.`);
    }
    if (sub === "active" || sub === "disable") {
      const id = args[1];
      const e = data.autosend.find(x => x.id === id);
      if (!e) return message.channel.send("> ID introuvable.");
      e.active = sub === "active";
      saveChat(data);
      if (!e.active) stopAutoSend(id); else refreshAutoSend(client);
      return message.channel.send(`> Entrée \`${id}\`: **${sub}**`);
    }
    if (sub === "del" || sub === "remove") {
      const id = args[1];
      data.autosend = data.autosend.filter(x => x.id !== id);
      saveChat(data);
      stopAutoSend(id);
      return message.channel.send("> 🗑️ Entrée supprimée.");
    }
    if (sub === "list" || sub === "status") {
      if (!data.autosend.length) return message.channel.send("> Aucune entrée.");
      return message.channel.send(data.autosend.map(e => `\`${e.id}\` <#${e.channelId}> ${e.delay}s ${e.active ? "✅" : "⏸️"}`).join("\n"));
    }
    if (sub === "unlock") {
      data.autosend.forEach(e => { e.active = true; });
      saveChat(data);
      refreshAutoSend(client);
      return message.channel.send("> 🔓 Toutes les entrées réactivées.");
    }
    return message.channel.send("> Usage: `autosend add|remove|active|disable|del|list|status|unlock`");
  },
};
