import { escapeHtml, sendHtml } from "../../utils/ServerKit.js";

const FLAGS = {
  ADMINISTRATOR: 1n,
  KICK_MEMBERS: 2n,
  BAN_MEMBERS: 4n,
  MANAGE_CHANNELS: 16n,
  MANAGE_GUILD: 32n,
  ADD_REACTIONS: 64n,
  VIEW_CHANNEL: 1024n,
  SEND_MESSAGES: 2048n,
  MANAGE_MESSAGES: 8192n,
  EMBED_LINKS: 16384n,
  ATTACH_FILES: 32768n,
  READ_MESSAGE_HISTORY: 65536n,
  MENTION_EVERYONE: 131072n,
  USE_EXTERNAL_EMOJIS: 262144n,
  CONNECT: 1048576n,
  SPEAK: 2097152n,
  MUTE_MEMBERS: 4194304n,
  MOVE_MEMBERS: 8388608n,
  MANAGE_NICKNAMES: 134217728n,
  MANAGE_ROLES: 268435456n,
  MANAGE_WEBHOOKS: 536870912n,
  MANAGE_EMOJIS_AND_STICKERS: 1073741824n,
};

function bits(role) {
  const permissions = role.permissions;
  const raw = permissions && typeof permissions === "object" ? (permissions.bitfield ?? permissions.raw ?? 0) : permissions;
  try { return BigInt(raw || 0); } catch (e) { return 0n; }
}

export default {
  name: "perms",
  description: "Génère un HTML des rôles du serveur",
  usage: "perms",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 8,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const roles = [...message.guild.roles.cache.values()]
      .sort((a, b) => b.position - a.position)
      .slice(0, 250);
    const columns = Object.keys(FLAGS);
    const head = columns.map(name => `<th>${escapeHtml(name)}</th>`).join("");
    const rows = roles.map(role => {
      const value = bits(role);
      const cells = columns.map(name => `<td class="${(value & FLAGS[name]) === FLAGS[name] ? "ok" : ""}">${(value & FLAGS[name]) === FLAGS[name] ? "✓" : "—"}</td>`).join("");
      return `<tr><th>${escapeHtml(role.name)}</th>${cells}</tr>`;
    }).join("");
    const body = `<h1>${escapeHtml(message.guild.name)} — rôles</h1><table><tr><th>Rôle</th>${head}</tr>${rows}</table>`;
    await sendHtml(message, `perms-${message.guild.id}`, body);
  },
};
