const PAGE_SIZE = 40;

export default {
  name: "memberlist",
  description: "Liste paginée des membres du serveur",
  aliases: ["listmembers", "memberspage"],
  usage: "memberlist [page|filtre]",
  category: "discord",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const first = (args[0] || "").trim();
    const page = Math.max(parseInt(first, 10) || 1, 1);
    const filter = (parseInt(first, 10) ? args.slice(1) : args).join(" ").trim().toLowerCase();

    let members = [...message.guild.members.cache.values()];

    if (filter) {
      members = members.filter(m =>
        m.user?.username?.toLowerCase().includes(filter) ||
        m.displayName?.toLowerCase().includes(filter)
      );
    }

    if (!members.length) {
      return message.channel.send(`> ❌ Aucun membre trouvé${filter ? ` pour « ${filter} »` : ""}.`);
    }

    members.sort((a, b) => (a.displayName || "").localeCompare(b.displayName || ""));

    const pages = Math.ceil(members.length / PAGE_SIZE);
    const current = Math.min(page, pages);
    const slice = members.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

    const lines = slice.map(m => `> ${m.user?.bot ? "🤖" : "👤"} **${m.displayName}** — \`${m.id}\``);

    await message.channel.send(
      `> 📋 **Membres** — page ${current}/${pages} (${members.length} résultat(s)${filter ? ` pour « ${filter} »` : ""})\n` +
        lines.join("\n") +
        (pages > 1 ? `\n> \`${client.prefix}memberlist ${current + 1}\` pour la suite` : "")
    .slice(0, 1900));
  },
};
