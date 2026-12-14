import { getSelfConfig, loadStore, postWebhook, saveStore } from "../../utils/SelfKit.js";

const FILE = "logs.json";
const TYPES = ["dm", "dmsent", "mentions", "vclive"];

export default {
  name: "logs",
  description: "Configure les logs et affiche les types de logs disponibles",
  usage: "logs setwebhook <url> | logs set <type> <url> | logs remove <type> | logs removewebhook | logs dm|dmsent|mentions|vclive on/off",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore(FILE, { webhook: null, types: {} });
    if (sub === "setwebhook") {
      if (!args[1]) return message.channel.send("> URL manquante.");
      try { await postWebhook(args[1], { content: "Webhook AZUR SB connecté." }); } catch (e) { return message.channel.send(`> ❌ ${e.message}`); }
      data.webhook = args[1];
      saveStore(FILE, data);
      return message.channel.send("> ✅ Webhook principal configuré.");
    }
    if (sub === "removewebhook") {
      data.webhook = null;
      saveStore(FILE, data);
      return message.channel.send("> ✅ Webhook principal retiré.");
    }
    if (sub === "set") {
      if (!TYPES.includes(String(args[1] || "").toLowerCase()) || !args[2]) return message.channel.send(`> Types: ${TYPES.join(", ")}`);
      data.types[args[1].toLowerCase()] = args[2];
      saveStore(FILE, data);
      return message.channel.send(`> ✅ \`${args[1]}\` configuré.`);
    }
    if (sub === "remove") {
      delete data.types[String(args[1] || "").toLowerCase()];
      saveStore(FILE, data);
      return message.channel.send("> ✅ Type retiré.");
    }
    if (TYPES.includes(sub)) {
      const enabled = String(args[1] || "").toLowerCase() === "on";
      data.types[sub] = enabled ? (data.webhook || data.types[sub] || true) : false;
      saveStore(FILE, data);
      return message.channel.send(`> ✅ Logs \`${sub}\`: ${enabled ? "on" : "off"}`);
    }
    return message.channel.send(`> **Types disponibles:** ${TYPES.join(", ")}\n> Webhook: ${data.webhook ? "configuré" : "absent"}\n> Couleur: \`${getSelfConfig().webhookColor}\``);
  },
};
