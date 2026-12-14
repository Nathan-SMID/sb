export default {
  name: "roleid",
  description: "Trouve l'ID d'un rôle à partir de son nom",
  aliases: ["findrole", "trouverrole"],
  usage: "roleid <nom du rôle>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const query = args.join(" ").trim().toLowerCase();
    if (!query) return message.channel.send(`> ❌ Usage : \`${client.prefix}roleid modo\``);

    const roles = [...message.guild.roles.cache.values()];
    const exact = roles.filter(r => r.name.toLowerCase() === query);
    const partial = roles.filter(r => r.name.toLowerCase().includes(query));
    const found = exact.length ? exact : partial;

    if (!found.length) return message.channel.send(`> ❌ Aucun rôle ne correspond à **${query}**.`);

    const lines = found.slice(0, 15).map(r => `• **${r.name}** — \`${r.id}\` (${r.members?.size ?? "?"} membres)`);
    await message.channel.send(
      `> 🔎 **Résultats pour « ${query} »** (${found.length})\n\n${lines.join("\n")}`
    );
  },
};
