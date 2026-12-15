import { loadStore, saveStore } from "../../utils/SelfKit.js";

const STORE = "guildsnaps.json";

function snapshotGuild(guild) {
  const roles = [...guild.roles.cache.values()]
    .sort((a, b) => b.position - a.position)
    .map(r => ({
      id: r.id,
      name: r.name,
      color: r.hexColor,
      position: r.position,
      hoist: r.hoist,
      mentionable: r.mentionable,
      managed: r.managed,
      permissions: String(r.permissions?.bitfield ?? "0"),
    }));

  const channels = [...guild.channels.cache.values()]
    .map(c => ({
      id: c.id,
      name: c.name,
      type: c.type,
      parentId: c.parentId || null,
      position: c.position ?? 0,
      nsfw: !!c.nsfw,
      topic: c.topic || null,
      rateLimit: c.rateLimitPerUser ?? 0,
      bitrate: c.bitrate ?? null,
      userLimit: c.userLimit ?? null,
    }));

  const emojis = [...guild.emojis.cache.values()].map(e => ({
    id: e.id,
    name: e.name,
    animated: !!e.animated,
    managed: !!e.managed,
  }));

  return {
    guild: {
      id: guild.id,
      name: guild.name,
      icon: guild.iconURL?.() || null,
      ownerId: guild.ownerId ?? null,
      memberCount: guild.memberCount ?? null,
      createdAt: guild.createdAt?.toISOString?.() || null,
    },
    roles,
    channels,
    emojis,
  };
}

function snapList(guildId) {
  const data = loadStore(STORE, { guilds: {} });
  return data.guilds?.[guildId] || [];
}

function snapSave(guildId, entry) {
  const data = loadStore(STORE, { guilds: {} });
  if (!data.guilds) data.guilds = {};
  if (!data.guilds[guildId]) data.guilds[guildId] = [];
  data.guilds[guildId].unshift(entry);
  data.guilds[guildId] = data.guilds[guildId].slice(0, 10);
  saveStore(STORE, data);
  return entry;
}

export { STORE, snapshotGuild, snapList, snapSave };

export default {
  name: "serversnap",
  description: "Enregistre une photographie (rôles, salons, emojis) du serveur",
  aliases: ["gsnap", "snapserver"],
  usage: "serversnap [nom]",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Commande utilisable uniquement dans un serveur.");

    const label = args.join(" ").slice(0, 40) || `snap-${new Date().toISOString().slice(0, 16)}`;
    const snap = snapshotGuild(message.guild);

    const entry = {
      id: `${Date.now()}`,
      label,
      date: new Date().toISOString(),
      counts: {
        roles: snap.roles.length,
        channels: snap.channels.length,
        emojis: snap.emojis.length,
      },
      data: snap,
    };

    snapSave(message.guild.id, entry);

    await message.channel.send(
      `> 📸 **Photographie enregistrée** sous \`${label}\` (id \`${entry.id}\`)\n` +
        `> Rôles : ${entry.counts.roles} • Salons : ${entry.counts.channels} • Emojis : ${entry.counts.emojis}\n` +
        `> Voir : \`${client.prefix}snaplist\` — Détails : \`${client.prefix}snapinfo ${entry.id}\``
    );
  },
};
