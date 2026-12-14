import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "find",
  description: "Trouve un utilisateur en vocal sur tous les serveurs",
  usage: "find <@user|id>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: `find <@user|id>`");
    const found = [];
    for (const guild of client.guilds?.cache?.values() || []) {
      const member = guild.members?.cache?.get(id) || await guild.members?.fetch?.(id).catch(() => null);
      const chId = member?.voice?.channelId;
      if (chId) found.push(`> ${guild.name} — <#${chId}>`);
      if (found.length >= 20) break;
    }
    return message.channel.send(found.length ? `> **Trouvé en vocal**\n${found.join("\n")}` : "> Pas en vocal sur les serveurs en cache.");
  },
};
