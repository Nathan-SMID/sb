import { getUser, saveEconomy, loadEconomy } from "../../utils/EconomyStore.js";
import { formatTime } from "../../utils/functions.js";

const COOLDOWN = 12 * 60 * 60 * 1000; // 12h

export default {
  name: "repgive",
  description: "Donne un point de réputation à un membre",
  aliases: ["giverep", "addrep"],
  usage: "repgive <@membre>",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const target = message.mentions?.users?.first();
    if (!target) return message.channel.send(`> ❌ Mentionne un membre : \`${client.prefix}repgive @membre\``);
    if (target.id === message.author.id) return message.channel.send("> ❌ Tu ne peux pas te donner de la réputation.");

    const me = getUser(message.author.id);
    const now = Date.now();
    const last = me.lastRep || 0;
    if (now - last < COOLDOWN) {
      return message.channel.send(`> ⏳ Tu pourras redonner de la réputation dans **${formatTime(COOLDOWN - (now - last))}**.`);
    }

    const them = getUser(target.id);
    them.rep += 1;
    me.lastRep = now;
    saveEconomy();

    await message.channel.send(`> ⭐ **+1 réputation** pour ${target.tag ?? target.username} (total : ${them.rep}).`);
  },
};
