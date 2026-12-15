import { addSaved, addSavedMany, listSaved, findSaved, removeSaved, clearSaved, messageFromDiscord } from "../../utils/MessageTools.js";

const fmt = (v) => v ? new Date(v).toLocaleString("fr-FR") : "?";

export default {
  name: "savedm",
  description: "Sauvegarde et consulte des messages localement",
  aliases: ["savemsg", "savedmessages"],
  usage: "savedm [save [nombre] | list | show <id> | search <mot> | remove <id> | clear]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 6,

  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();

    if (sub === "save") {
      const count = Math.min(Math.max(parseInt(args[1], 10) || 20, 1), 200);
      let fetched;
      try { fetched = await message.channel.messages.fetch({ limit: count }); }
      catch (err) { return message.channel.send(`> ❌ Lecture impossible (${err.message}).`); }

      const items = [...(fetched?.values?.() || [])]
        .filter((m) => m.id !== message.id)
        .map((m) => messageFromDiscord(m, message.guild?.id, "fetch"));
      const total = addSavedMany(items);
      return message.channel.send(`> 💾 **${total}** message(s) sauvegardé(s).`);
    }

    if (sub === "list" || !sub) {
      const items = listSaved(12);
      if (!items.length) return message.channel.send("> 📭 Aucun message sauvegardé.");
      const lines = items.map((m) => `> \`${m.id}\` **${m.authorTag}** — ${m.content.slice(0, 75)}`);
      return message.channel.send(`> 💾 **Messages sauvegardés**\n${lines.join("\n")}`.slice(0, 1900));
    }

    if (sub === "show" || sub === "get") {
      const item = findSaved(args[1]);
      if (!item) return message.channel.send("> ⚠️ Message introuvable.");
      return message.channel.send(
        `> 💾 **${item.authorTag}** • ${fmt(item.createdAt)}\n> ${item.content}\n> Source : ${item.source}`
      );
    }

    if (sub === "search" || sub === "find") {
      const query = args.slice(1).join(" ");
      if (!query) return message.channel.send(`> ℹ️ \`${client.prefix}savedm search <mot>\``);
      const items = listSaved(10, query);
      if (!items.length) return message.channel.send("> 🔍 Aucun résultat.");
      const lines = items.map((m) => `> \`${m.id}\` **${m.authorTag}** — ${m.content.slice(0, 80)}`);
      return message.channel.send(`> 🔍 **Résultats**\n${lines.join("\n")}`.slice(0, 1900));
    }

    if (sub === "remove" || sub === "del") {
      const removed = removeSaved(args[1]);
      return message.channel.send(removed ? `> 🗑️ ${removed} message(s) supprimé(s).` : "> ⚠️ Message introuvable.");
    }

    if (sub === "clear") {
      const total = clearSaved();
      return message.channel.send(`> 🧹 **${total}** message(s) effacé(s).`);
    }

    return message.channel.send(`> ⚠️ Sous-commande inconnue : \`${sub}\`.`);
  },
};

export { addSaved };
