const ZONES = [
  ["Paris", "Europe/Paris"],
  ["Londres", "Europe/London"],
  ["UTC", "UTC"],
  ["New York", "America/New_York"],
  ["Los Angeles", "America/Los_Angeles"],
  ["São Paulo", "America/Sao_Paulo"],
  ["Moscou", "Europe/Moscow"],
  ["Dubaï", "Asia/Dubai"],
  ["Tokyo", "Asia/Tokyo"],
  ["Shanghai", "Asia/Shanghai"],
  ["Sydney", "Australia/Sydney"],
  ["Montréal", "America/Toronto"],
];

export default {
  name: "worldclock",
  description: "Heure actuelle dans plusieurs fuseaux",
  aliases: ["hours", "clock"],
  usage: "worldclock [ville]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const query = args.join(" ").trim().toLowerCase();

    const chosen = query
      ? ZONES.filter(([name]) => name.toLowerCase().includes(query))
      : ZONES;

    if (!chosen.length) {
      return message.channel.send(
        `> ❌ Ville inconnue. Disponibles : ${ZONES.map(([n]) => n).join(", ")}.`
      );
    }

    const formatter = zone =>
      new Intl.DateTimeFormat("fr-FR", {
        timeZone: zone,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());

    const lines = chosen.map(([name, zone]) => `> **${name}** — ${formatter(zone)}`);

    await message.channel.send(`> 🌍 **Heures locales**\n${lines.join("\n")}`.slice(0, 1900));
  },
};
