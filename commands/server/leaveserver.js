import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "leaveserver",
  description: "Quitter un serveur",
  usage: "leaveserver [serverId] | leaveserver all except <serverId...>",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    if (!args.length) {
      if (!message.guild) return message.channel.send("> Usage: `leaveserver <serverId>`");
      try { await message.guild.leave(); return message.channel.send("> ✅ Serveur quitté."); }
      catch (e) { return message.channel.send(`> ❌ ${e.message}`); }
    }
    const sub = String(args[0] || "").toLowerCase();
    if (sub === "all") {
      const exceptIdx = args.indexOf("except");
      const except = exceptIdx >= 0 ? new Set(args.slice(exceptIdx + 1).map(cleanId).filter(Boolean)) : new Set();
      let left = 0;
      for (const g of client.guilds?.cache?.values() || []) {
        if (except.has(g.id)) continue;
        try { await g.leave(); left++; } catch (e) {}
      }
      return message.channel.send(`> ✅ Quitté ${left} serveur(s).`);
    }
    const id = cleanId(args[0]);
    const guild = client.guilds?.cache?.get(id);
    if (!guild) return message.channel.send("> Serveur introuvable.");
    try { await guild.leave(); return message.channel.send("> ✅ Serveur quitté."); }
    catch (e) { return message.channel.send(`> ❌ ${e.message}`); }
  },
};
