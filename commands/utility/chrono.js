export default {
  name: "chrono",
  description: "Commande Chrono",
  usage: "chrono [start|stop|reset]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const key = `chrono:${message.author.id}`;
    const sub = String(args[0] || "start").toLowerCase();
    if (sub === "reset" || sub === "stop") {
      const start = client._chronos?.get?.(key);
      if (!start) return message.channel.send("> Chrono non démarré.");
      const ms = Date.now() - start;
      client._chronos?.delete?.(key);
      return message.channel.send(`> ⏱️ ${Math.floor(ms / 1000)}s ${ms % 1000}ms`);
    }
    if (!client._chronos) client._chronos = new Map();
    client._chronos.set(key, Date.now());
    return message.channel.send("> ⏱️ Chrono démarré.");
  },
};
