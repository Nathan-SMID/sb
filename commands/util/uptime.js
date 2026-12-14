export default {
  name: "uptime",
  description: "Afficher le temps de fonctionnement et quelques infos",
  usage: "uptime",
  category: "util",
  cooldown: 2,
  async execute(client, message) {
    const ms = client.uptime || 0;
    const s = Math.floor(ms / 1000) % 60;
    const m = Math.floor(ms / 60000) % 60;
    const h = Math.floor(ms / 3600000) % 24;
    const d = Math.floor(ms / 86400000);
    const ping = Math.round(client.ws?.ping || 0);
    return message.channel.send(`> ⏱️ Uptime: \`${d}j ${h}h ${m}m ${s}s\` | Ping: \`${ping}ms\` | Serveurs: \`${client.guilds.cache.size}\``);
  },
};
