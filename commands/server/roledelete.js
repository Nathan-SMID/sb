export default {
  name: "roledelete",
  description: "Supprime un rôle après confirmation",
  aliases: ["rolesupprimer", "roledel"],
  usage: "roledelete <@role|ID> [confirm]",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const role = message.mentions?.roles?.first()
      || message.guild.roles.cache.get((args[0] || "").replace(/\D/g, ""));

    if (!role) return message.channel.send("> ❌ Mentionne le rôle à supprimer ou donne son ID.");
    if (role.managed) return message.channel.send("> ⚠️ Ce rôle est géré par une intégration, impossible de le supprimer.");
    if (role.id === message.guild.roles.everyone.id) return message.channel.send("> ⚠️ Impossible de supprimer @everyone.");

    const confirmed = args.slice(1).some(a => ["confirm", "oui", "yes"].includes(a.toLowerCase()));
    if (!confirmed) {
      return message.channel.send(
        `> ⚠️ Supprimer **${role.name}** (${role.members?.size ?? "?"} membre(s)) ? Action irréversible.\n` +
          `> Tape \`${client.prefix}roledelete ${role.id} confirm\` pour valider.`
      );
    }

    const name = role.name;
    try {
      await role.delete(`Demandé par ${message.author.username}`);
      await message.channel.send(`> 🗑️ Rôle **${name}** supprimé.`);
    } catch (err) {
      await message.channel.send(`> ❌ Suppression impossible (${err.message}).`);
    }
  },
};
