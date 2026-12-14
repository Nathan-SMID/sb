import { getSelfConfig, setSelfConfig } from "../../utils/SelfKit.js";

const DEFAULTS = { s: "search", si: "serverinfo", p: "ping", u: "uptime", h: "help" };

export default {
  name: "alias",
  description: "Crée et gère tes alias personnels",
  usage: "alias <add|delete|list|defaults> [commande] [alias]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const config = getSelfConfig();
    if (sub === "list" || !sub) {
      const entries = Object.entries(config.aliases || {});
      return message.channel.send(entries.length ? `> ${entries.map(([alias, target]) => `\`${alias}\` → \`${target}\``).join("\n")}` : "> Aucun alias.");
    }
    if (sub === "defaults") {
      config.aliases = { ...DEFAULTS, ...(config.aliases || {}) };
      setSelfConfig({ aliases: config.aliases });
      return message.channel.send("> ✅ Alias par défaut chargés.");
    }
    if (sub === "add") {
      if (!args[1] || !args[2]) return message.channel.send("> Usage: `alias add <commande> <alias>`");
      config.aliases[args[2].toLowerCase()] = args[1].toLowerCase();
      setSelfConfig({ aliases: config.aliases });
      return message.channel.send(`> ✅ \`${args[2]}\` → \`${args[1]}\``);
    }
    if (sub === "delete") {
      const alias = String(args[1] || "").toLowerCase();
      if (!config.aliases?.[alias]) return message.channel.send("> Alias introuvable.");
      delete config.aliases[alias];
      setSelfConfig({ aliases: config.aliases });
      return message.channel.send(`> ✅ \`${alias}\` supprimé.`);
    }
    return message.channel.send("> Usage: `alias <add|delete|list|defaults>`");
  },
};
