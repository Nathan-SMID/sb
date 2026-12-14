const LABELS = {
  ADMINISTRATOR: "Administrateur",
  MANAGE_GUILD: "Gérer le serveur",
  MANAGE_ROLES: "Gérer les rôles",
  MANAGE_CHANNELS: "Gérer les salons",
  MANAGE_MESSAGES: "Gérer les messages",
  MANAGE_WEBHOOKS: "Gérer les webhooks",
  MANAGE_EMOJIS_AND_STICKERS: "Gérer les emojis",
  MANAGE_NICKNAMES: "Gérer les pseudos",
  KICK_MEMBERS: "Expulser",
  BAN_MEMBERS: "Bannir",
  MENTION_EVERYONE: "Mentionner everyone",
  VIEW_AUDIT_LOG: "Voir les logs",
  MODERATE_MEMBERS: "Timeout",
  SEND_MESSAGES: "Envoyer des messages",
  READ_MESSAGE_HISTORY: "Lire l'historique",
  ATTACH_FILES: "Joindre des fichiers",
  EMBED_LINKS: "Liens intégrés",
  ADD_REACTIONS: "Ajouter des réactions",
  USE_EXTERNAL_EMOJIS: "Emojis externes",
  CONNECT: "Se connecter au vocal",
  SPEAK: "Parler",
  STREAM: "Streamer",
  MUTE_MEMBERS: "Mettre en sourdine",
  DEAFEN_MEMBERS: "Assourdir",
  MOVE_MEMBERS: "Déplacer",
  CREATE_INSTANT_INVITE: "Créer une invitation",
  CHANGE_NICKNAME: "Changer son pseudo",
  PRIORITY_SPEAKER: "Voix prioritaire",
};

export default {
  name: "roleperms",
  description: "Liste les permissions d'un rôle",
  aliases: ["permissionsrole", "rolepermissions"],
  usage: "roleperms <@role|nom|ID>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const mention = message.mentions?.roles?.first();
    const query = args.join(" ").trim();

    const role = mention
      || message.guild.roles.cache.get((args[0] || "").replace(/\D/g, ""))
      || [...message.guild.roles.cache.values()].find(r => r.name.toLowerCase() === query.toLowerCase())
      || [...message.guild.roles.cache.values()].find(r => r.name.toLowerCase().includes(query.toLowerCase()));

    if (!query) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}roleperms @role\` ou un nom de rôle.`);
    }
    if (!role) return message.channel.send(`> ❌ Rôle **${query}** introuvable.`);

    const granted = role.permissions?.toArray?.() || [];
    if (!granted.length) {
      return message.channel.send(`> 🎭 **${role.name}** — aucune permission accordée (couleur ${role.hexColor}).`);
    }

    const lines = granted.map(p => `• ${LABELS[p] || p}`);
    await message.channel.send(
      `> 🎭 **Permissions de ${role.name}** (${granted.length})\n` +
        `> Couleur : ${role.hexColor} • Membres : ${role.members?.size ?? "?"}\n\n` +
        lines.join("\n").slice(0, 1600)
    );
  },
};
