import { addStatus, listStatuses, removeStatus, recordStatus } from "../../utils/TrackerKit.js";

export default {
  name: "statustracker",
  description: "Surveille les changements de statut d'utilisateurs",
  aliases: ["statuslog", "statuswatch"],
  usage: "statustracker [add @user | list | remove <id> | check]",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const gid = message.guild?.id || "dm";
    const sub = (args[0] || "").toLowerCase();

    if (sub === "add") {
      const user = message.mentions?.users?.first();
      const id = user?.id || args[1]?.replace(/[<@!>]/g, "");
      if (!id) return message.channel.send(`> ℹ️ \`${client.prefix}statustracker add @user\``);
      const item = addStatus(gid, id, user?.tag || id);
      return message.channel.send(`> 👁️ Suivi activé pour <@${id}> (\`${item.id}\`).`);
    }

    if (sub === "list" || !sub) {
      const items = listStatuses(gid);
      if (!items.length) return message.channel.send("> 📭 Aucun statut suivi.");
      const lines = items.map((s) => `> \`${s.id}\` <@${s.userId}> — ${s.changes || 0} changement(s) • ${s.lastStatus || "aucun"}`);
      return message.channel.send(`> 👁️ **Statuts suivis** (${items.length})\n${lines.join("\n")}`.slice(0, 1900));
    }

    if (sub === "remove" || sub === "del") {
      if (!args[1]) return message.channel.send(`> ℹ️ \`${client.prefix}statustracker remove <id>\``);
      const removed = removeStatus(gid, args[1]);
      return message.channel.send(removed ? `> 🗑️ ${removed} suivi(s) retiré(s).` : "> ⚠️ Suivi introuvable.");
    }

    if (sub === "check") {
      const items = listStatuses(gid);
      if (!items.length) return message.channel.send("> 📭 Aucun statut suivi.");
      const lines = [];
      for (const s of items) {
        const user = client.users.cache?.get?.(s.userId) || await client.users.fetch?.(s.userId).catch(() => null);
        const status = user?.presence?.activities?.[0]?.name || "inactif";
        recordStatus(gid, s.userId, user?.tag || s.tag, status);
        lines.push(`> <@${s.userId}> — ${status}`);
      }
      return message.channel.send(`> 👁️ **Statuts actuels**\n${lines.join("\n")}`.slice(0, 1900));
    }

    return message.channel.send(`> ⚠️ Sous-commande inconnue : \`${sub}\`.`);
  },
};
