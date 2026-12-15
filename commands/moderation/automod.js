import { getAutoConfig, setAutoConfig, describeConfig } from "../../utils/AutoModKit.js";

export default {
  name: "automod",
  description: "Configure le filtre de messages du serveur",
  aliases: ["automodconfig", "automodset", "modconfig"],
  usage: "automod [on | off | invites on/off | links on/off | spam <n> | addword <mot> | delword <mot> | words | reset]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageGuild"],
  cooldown: 5,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const guildId = message.guild.id;
    const cfg = getAutoConfig(guildId);
    const sub = (args[0] || "").toLowerCase();
    const rest = args.slice(1);
    const onOff = (v) => ["on", "oui", "1", "true"].includes(String(v).toLowerCase());

    if (!sub) return message.channel.send(describeConfig(cfg));

    if (sub === "on" || sub === "off") {
      const next = setAutoConfig(guildId, { enabled: sub === "on" });
      return message.channel.send(describeConfig(next));
    }

    if (sub === "invites" || sub === "links") {
      if (!rest[0]) return message.channel.send(`> ℹ️ \`${client.prefix}automod ${sub} on|off\``);
      const next = setAutoConfig(guildId, { [sub]: onOff(rest[0]) });
      return message.channel.send(describeConfig(next));
    }

    if (sub === "spam") {
      const n = parseInt(rest[0], 10);
      if (!Number.isFinite(n)) return message.channel.send(`> ℹ️ \`${client.prefix}automod spam <2-30|0>\``);
      const next = setAutoConfig(guildId, { spam: Math.min(Math.max(n, 0), 30) });
      return message.channel.send(describeConfig(next));
    }

    if (sub === "addword" || sub === "delword") {
      const word = rest.join(" ").trim().slice(0, 60);
      if (!word) return message.channel.send(`> ℹ️ \`${client.prefix}automod ${sub} <mot>\``);

      const words = [...cfg.words];
      if (sub === "addword") {
        if (!words.includes(word.toLowerCase())) words.push(word.toLowerCase());
      } else {
        const idx = words.findIndex((w) => w.toLowerCase() === word.toLowerCase());
        if (idx >= 0) words.splice(idx, 1);
      }
      const next = setAutoConfig(guildId, { words });
      return message.channel.send(describeConfig(next));
    }

    if (sub === "words") {
      return message.channel.send(
        cfg.words.length
          ? `> 🚫 Mots interdits : ${cfg.words.map((w) => `\`${w}\``).join(", ")}`
          : "> 🚫 Aucun mot interdit."
      );
    }

    if (sub === "reset") {
      const next = setAutoConfig(guildId, {
        enabled: false,
        words: [],
        invites: false,
        links: false,
        spam: 0,
      });
      return message.channel.send(describeConfig(next));
    }

    return message.channel.send(
      `> ⚠️ Sous-commande inconnue : \`${sub}\`.\n` +
        `> \`on\`, \`off\`, \`invites\`, \`links\`, \`spam\`, \`addword\`, \`delword\`, \`words\`, \`reset\``
    );
  },
};
