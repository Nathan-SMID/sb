import { formatTime } from "../../utils/functions.js";

export default {
  name: "serverstats",
  description: "Vue d'ensemble complète du serveur",
  aliases: ["guildstats", "statsguild"],
  usage: "serverstats",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const g = message.guild;
    const channels = g.channels.cache;
    const count = type => [...channels.values()].filter(c => c.type === type).length;

    const members = g.members.cache;
    const botCount = [...members.values()].filter(m => m.user?.bot).length;
    const humanCount = members.size - botCount;

    const online = [...members.values()].filter(m =>
      m.presence && m.presence.status !== "offline"
    ).length;

    const createdAt = g.createdAt;
    const tier = g.premiumTier ?? 0;
    const boosters = g.premiumSubscriptionCount ?? 0;

    await message.channel.send(
      `> 🏰 **${g.name}**\n` +
        `> 🆔 \`${g.id}\` • propriétaire <@${g.ownerId}>\n` +
        `> 📅 Créé le ${createdAt.toLocaleDateString()} (${formatTime(Date.now() - createdAt.getTime())})\n\n` +
        `> 👥 **Membres** : ${g.memberCount} (${humanCount} humains, ${botCount} bots)\n` +
        `> 🟢 En ligne : ${online} (cache)\n` +
        `> 📁 **Salons** : ${channels.size} — texte ${count("GUILD_TEXT")}, vocal ${count("GUILD_VOICE")}, catégories ${count("GUILD_CATEGORY")}\n` +
        `> 🎭 **Rôles** : ${g.roles.cache.size}\n` +
        `> 😀 **Emojis** : ${g.emojis.cache.size} • 🎨 **Stickers** : ${g.stickers?.cache?.size ?? 0}\n` +
        `> 💎 **Boosts** : niveau ${tier} — ${boosters} boost(s)\n` +
        `> 🔒 **Vérification** : ${g.verificationLevel ?? "inconnu"}`
    );
  },
};
