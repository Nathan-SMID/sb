import { addBirthday, listBirthdays, birthdaysToday, removeBirthday, setBirthdayChannel, getBirthdayChannel } from "../../utils/TrackerKit.js";

export default {
  name: "birthday",
  description: "Gère les anniversaires des membres du serveur",
  aliases: ["bday", "birthdays"],
  usage: "birthday [add @user AAAA-MM-JJ | list | today | remove <id>]",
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
      const date = args.find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
      if (!id || !date) {
        return message.channel.send(`> ℹ️ \`${client.prefix}birthday add @user 2000-05-14\``);
      }
      const item = addBirthday(gid, id, user?.tag || id, date);
      if (!item) return message.channel.send("> ⚠️ Date invalide (format AAAA-MM-JJ).");
      return message.channel.send(`> 🎂 Anniversaire de <@${id}> enregistré : ${date}.`);
    }

    if (sub === "today" || sub === "now") {
      const items = birthdaysToday(gid);
      if (!items.length) return message.channel.send("> 🎂 Aucun anniversaire aujourd'hui.");
      const line = items.map((b) => `<@${b.userId}>`).join(" ");
      return message.channel.send(`> 🎂 **Anniversaires du jour** — ${line}`);
    }

    if (sub === "channel") {
      const ch = message.mentions?.channels?.first() || message.channel;
      setBirthdayChannel(gid, ch.id);
      return message.channel.send(`> 🎂 Salon des anniversaires : <#${ch.id}>.`);
    }

    if (sub === "show" && getBirthdayChannel(gid)) {
      return message.channel.send(`> 🎂 Salon des anniversaires : <#${getBirthdayChannel(gid)}>.`);
    }

    if (sub === "remove" || sub === "del") {
      if (!args[1]) return message.channel.send(`> ℹ️ \`${client.prefix}birthday remove <id>\``);
      const removed = removeBirthday(gid, args[1]);
      return message.channel.send(removed ? `> 🗑️ ${removed} anniversaire(s) retiré(s).` : "> ⚠️ Anniversaire introuvable.");
    }

    const items = listBirthdays(gid);
    if (!items.length) return message.channel.send("> 📭 Aucun anniversaire enregistré.");
    const lines = items.slice(0, 15).map((b) => `> \`${b.id}\` <@${b.userId}> — ${b.date}`);
    return message.channel.send(`> 🎂 **Anniversaires** (${items.length})\n${lines.join("\n")}`.slice(0, 1900));
  },
};
