import { orderedGuilds } from "../../utils/ServerKit.js";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export default {
  name: "serverleave",
  description: "Quitte les serveurs spécifiés par leur numéro",
  usage: "serverleave <numéros>",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 30,

  async execute(client, message, args) {
    const guilds = orderedGuilds(client);
    const numbers = [...new Set(args.join(" ").split(/[,\s]+/).map(part => parseInt(part, 10)).filter(n => Number.isInteger(n) && n > 0))].slice(0, 50);
    if (!numbers.length) return message.channel.send("> Usage: `serverleave <numéros>` — voir `serverlist`.");
    let left = 0;
    for (const number of numbers) {
      const guild = guilds[number - 1];
      if (!guild) continue;
      try { await guild.leave(); left++; } catch (e) {}
      await sleep(400);
    }
    return message.channel.send(`> ✅ ${left}/${numbers.length} serveur(s) quitté(s).`);
  },
};
