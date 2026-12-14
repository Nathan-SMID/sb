function snowflakeDate(id) {
  if (!/^\d{15,20}$/.test(String(id))) return null;
  const ms = Number((BigInt(id) >> 22n) + 1420070400000n);
  return Number.isFinite(ms) ? new Date(ms) : null;
}

function humanize(ms) {
  const abs = Math.abs(ms);
  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs % 86400000) / 3600000);
  const minutes = Math.floor((abs % 3600000) / 60000);
  const seconds = Math.floor((abs % 60000) / 1000);
  const parts = [];
  if (days) parts.push(`${days}j`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  if (seconds || !parts.length) parts.push(`${seconds}s`);
  return parts.join(" ");
}

export default {
  name: "timediff",
  description: "Affiche la différence de temps entre deux messages.",
  usage: "timediff <id_message_1> <id_message_2>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const a = snowflakeDate(args[0]);
    const b = snowflakeDate(args[1]);
    if (!a || !b) return message.channel.send("> Usage: `timediff <id_message_1> <id_message_2>`");
    const diff = b.getTime() - a.getTime();
    return message.channel.send(
      `> **${a.toISOString()}** → **${b.toISOString()}**\n> Différence : \`${humanize(diff)}\` (${diff >= 0 ? "+" : "-"}${Math.abs(diff)}ms)`
    );
  },
};
