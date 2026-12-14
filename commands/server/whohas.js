export default {
  name: "whohas",
  description: "Liste les membres qui possèdent un rôle",
  aliases: ["quiaunrole", "rolewho"],
  usage: "whohas <@role|nom|ID>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const mention = message.mentions?.roles?.first();
    const query = args.join(" ").trim();
    if (!query) return message.channel.send(`> ❌ Usage : \`${client.prefix}whohas @role\``);

    const role = mention
      || message.guild.roles.cache.get((args[0] || "").replace(/\D/g, ""))
      || [...message.guild.roles.cache.values()].find(r => r.name.toLowerCase() === query.toLowerCase());

    if (!role) return message.channel.send(`> ❌ Rôle **${query}** introuvable.`);

    const members = role.members;
    if (!members || !members.size) {
      return message.channel.send(`> ℹ️ Personne ne possède **${role.name}** (ou cache incomplet).`);
    }

    const list = [...members.values()].slice(0, 40).map(m => `<@${m.id}>`);
    await message.channel.send(
      `> 🎭 **${role.name}** — ${members.size} membre(s)\n` +
        `${list.join(" ")}${members.size > 40 ? ` … +${members.size - 40}` : ""}`.slice(0, 1900)
    );
  },
};
