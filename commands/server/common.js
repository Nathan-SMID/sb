import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "common",
  description: "Affiche les membres en commun avec un autre serveur.",
  usage: "common <serverId>",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const otherId = cleanId(args[0]);
    if (!otherId) return message.channel.send("> Usage: `common <serverId>`");
    const other = client.guilds?.cache?.get(otherId);
    if (!other) return message.channel.send("> Serveur introuvable (pas en commun/cache).");
    const a = new Set((await message.guild.members.fetch({ limit: 1000 }).catch(() => new Map())).keys());
    const b = new Set((await other.members.fetch({ limit: 1000 }).catch(() => new Map())).keys());
    const commonIds = [...a].filter(id => b.has(id) && id !== client.user?.id).slice(0, 30);
    return message.channel.send(commonIds.length
      ? `> **Membres en commun (${commonIds.length}+)**\n> ${commonIds.map(id => `<@${id}>`).join(" ")}`
      : "> Aucun membre en commun trouvé (limité au cache/fetch)."
    );
  },
};
