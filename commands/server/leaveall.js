export default {
  name: "leaveall",
  description: "Quitte tous les serveurs où le bot est présent, avec confirmation",
  usage: "leaveall --confirm [except id1,id2...]",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 300,

  async execute(client, message, args) {
    if (!args.includes("--confirm")) {
      return message.channel.send(`> ⚠️ Quitter tous les serveurs. Confirme avec \`${client.prefix}leaveall --confirm\`.`);
    }
    const exceptIdx = args.indexOf("except");
    const except = exceptIdx >= 0 ? new Set(args.slice(exceptIdx + 1).join(",").split(",").map(s => s.trim()).filter(Boolean)) : new Set();
    const guilds = [...(client.guilds?.cache?.values() || [])].filter(g => !except.has(g.id));
    let left = 0;
    for (const g of guilds) {
      try { await g.leave(); left++; } catch (e) {}
    }
    return message.channel.send(`> ✅ Quitté ${left} serveur(s).`);
  },
};
