export default {
  name: "mutual",
  description: "Affiche simplement la liste des serveurs en commun",
  usage: "mutual <@user|id>",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const id = message.mentions?.users?.first()?.id || (args[0] || "").replace(/[^\d]/g, "");
    if (!id) return message.channel.send("> Usage: `mutual <@user|id>`");
    const mutuals = client.guilds?.cache?.filter(g => g.members?.cache?.has?.(id)) || new Map();
    const names = [...mutuals.values()].slice(0, 30).map(g => `> • ${g.name} (\`${g.id}\`)`);
    return message.channel.send(names.length
      ? `> **Serveurs en commun (${mutuals.size})**\n${names.join("\n")}`
      : "> Aucun serveur en commun (dans le cache)."
    );
  },
};
