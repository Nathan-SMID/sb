import { getSelfConfig, setSelfConfig } from "../../utils/SelfKit.js";

export default {
  name: "customcmd",
  description: "Crée et gère tes commandes personnalisées",
  usage: "customcmd <add|delete|list> [nom] [message]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const config = getSelfConfig();
    if (sub === "list" || !sub) {
      const entries = Object.entries(config.customcmds || {});
      return message.channel.send(entries.length ? `> ${entries.map(([name, text]) => `\`${name}\` → ${String(text).slice(0, 80)}`).join("\n")}` : "> Aucune commande personnalisée.");
    }
    if (sub === "add") {
      const name = String(args[1] || "").toLowerCase();
      const text = args.slice(2).join(" ").trim();
      if (!name || !text) return message.channel.send("> Usage: `customcmd add <nom> <message>`");
      config.customcmds[name] = text;
      setSelfConfig({ customcmds: config.customcmds });
      return message.channel.send(`> ✅ \`${name}\` créée.`);
    }
    if (sub === "delete") {
      const name = String(args[1] || "").toLowerCase();
      if (!config.customcmds?.[name]) return message.channel.send("> Commande introuvable.");
      delete config.customcmds[name];
      setSelfConfig({ customcmds: config.customcmds });
      return message.channel.send(`> ✅ \`${name}\` supprimée.`);
    }
    return message.channel.send("> Usage: `customcmd <add|delete|list>`");
  },
};
