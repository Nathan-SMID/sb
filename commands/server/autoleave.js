import { cleanId, durationMs, loadAutoleave, saveAutoleave } from "../../utils/ServerKit.js";

export default {
  name: "autoleave",
  description: "Quitte automatiquement les nouveaux serveurs après un délai, avec liste blanche",
  usage: "autoleave on [temps] | autoleave off | autoleave delay <temps> | autoleave on add wl <id_serveur> | autoleave wl",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const config = loadAutoleave();
    const sub = String(args[0] || "").toLowerCase();

    if (sub === "wl") {
      if (!config.whitelist.length) return message.channel.send("> Liste blanche vide.");
      return message.channel.send(`> **Liste blanche (${config.whitelist.length})**\n> ${config.whitelist.map(id => `\`${id}\``).join(" ")}`);
    }

    if (sub === "on" && String(args[1] || "").toLowerCase() === "add" && String(args[2] || "").toLowerCase() === "wl") {
      const id = cleanId(args[3]);
      if (!id) return message.channel.send("> ID de serveur manquant.");
      if (!config.whitelist.includes(id)) config.whitelist.push(id);
      config.whitelist = config.whitelist.slice(0, 200);
      saveAutoleave(config);
      return message.channel.send(`> ✅ \`${id}\` ajouté à la liste blanche.`);
    }

    if (sub === "off") {
      config.enabled = false;
      saveAutoleave(config);
      return message.channel.send("> ✅ Autoleave désactivé.");
    }

    if (sub === "delay") {
      const ms = durationMs(args[1]);
      if (!ms) return message.channel.send("> Usage: `autoleave delay <temps>` — ex: `2m`");
      config.delay = Math.max(Math.round(ms / 1000), 5);
      saveAutoleave(config);
      return message.channel.send(`> ✅ Délai: ${config.delay}s.`);
    }

    if (sub === "on") {
      const ms = durationMs(args[1]);
      if (args[1] && !ms) return message.channel.send("> Temps invalide.");
      config.enabled = true;
      if (ms) config.delay = Math.max(Math.round(ms / 1000), 5);
      saveAutoleave(config);
      return message.channel.send(`> ✅ Autoleave activé (${config.delay}s, ${config.whitelist.length} exception(s)).`);
    }

    return message.channel.send(`> Usage: \`${client.prefix}${config.enabled ? "autoleave off" : "autoleave on [temps]"}\``);
  },
};
