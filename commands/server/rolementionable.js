export default {
  name: "rolementionable",
  description: "Active ou désactive la mention possible d'un rôle",
  aliases: ["roleping", "togglemention"],
  usage: "rolementionable <@role> [on|off]",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const role = message.mentions?.roles?.first()
      || message.guild.roles.cache.get((args[0] || "").replace(/\D/g, ""));

    if (!role) return message.channel.send(`> ❌ Mentionne un rôle ou donne son ID.`);

    const mode = (args[1] || "").toLowerCase();
    const next = mode === "on" || mode === "true" ? true
      : mode === "off" || mode === "false" ? false
      : !role.mentionable;

    try {
      await role.setMentionable(next, `Demandé par ${message.author.username}`);
      await message.channel.send(`> 🎭 **${role.name}** est maintenant ${next ? "mentionnable" : "non mentionnable"}.`);
    } catch (err) {
      await message.channel.send(`> ❌ Impossible de modifier le rôle (${err.message}).`);
    }
  },
};
