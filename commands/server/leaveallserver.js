import { orderedGuilds } from "../../utils/ServerKit.js";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export default {
  name: "leaveallserver",
  description: "Quitte tous les serveurs où le compte est présent",
  usage: "leaveallserver [confirm]",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 60,

  async execute(client, message, args) {
    if (!["confirm", "--confirm"].includes(String(args[0] || "").toLowerCase())) {
      return message.channel.send(`> ⚠️ Massif. Confirme avec \`${client.prefix}leaveallserver confirm\``);
    }
    const guilds = orderedGuilds(client).slice(0, 500);
    let left = 0;
    for (const guild of guilds) {
      try { await guild.leave(); left++; } catch (e) {}
      await sleep(600);
    }
    return message.channel.send(`> ✅ ${left}/${guilds.length} serveur(s) quitté(s).`);
  },
};
