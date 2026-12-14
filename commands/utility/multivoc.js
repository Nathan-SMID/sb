export default {
  name: "multivoc",
  description: "Gestion des connexions vocales multiples",
  usage: "multivoc <add|join|off|remove|list|status|edit> [paramètres]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const sub = String(args[0] || "status").toLowerCase();
    if (sub === "list" || sub === "status") {
      return message.channel.send("> ⚠️ multivoc: feature avancée non activée (nécessite gestion multi-comptes).");
    }
    return message.channel.send("> ⚠️ multivoc: non implémenté dans ce build.");
  },
};
