export default {
  name: "decos",
  description: "Liste votre avatar et toutes vos décorations Discord par catégorie",
  usage: "decos",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const user = client.user;
    const avatar = user?.displayAvatarURL?.({ size: 512, dynamic: true }) || "aucun";
    const flags = user?.flags?.bitfield ?? user?.flags ?? 0;
    return message.channel.send([
      `> **Avatar:** ${avatar}`,
      `> **Bannière:** ${user?.bannerURL?.({ size: 512 }) || "aucune"}`,
      `> **Décorations (flags):** \`${flags}\``,
      `> **Thème:** ${user?.theme || "auto"}`,
    ].join("\n"));
  },
};
