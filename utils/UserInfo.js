// Résolution et mise en forme d'un membre / utilisateur pour les commandes d'info.

export function cleanId(value) {
  return String(value || "").replace(/[^\d]/g, "");
}

export function resolveTarget(client, message, arg) {
  const mentioned = message.mentions?.members?.first() || message.mentions?.users?.first();
  if (mentioned) {
    const member = message.guild?.members?.cache?.get(mentioned.id) || null;
    return { user: mentioned.user || mentioned, member };
  }

  const id = cleanId(arg);
  if (id) {
    const member = message.guild?.members?.cache?.get(id) || null;
    const user = member?.user || client.users?.cache?.get(id) || null;
    if (member || user) return { user: user || member, member };
  }

  if (!arg) {
    return {
      user: message.author,
      member: message.member || message.guild?.members?.cache?.get(message.author.id) || null,
    };
  }

  const query = String(arg).toLowerCase();
  const pool = [...(message.guild?.members?.cache?.values?.() || [])];
  const found = pool.find(m =>
    m.user?.username?.toLowerCase() === query ||
    m.displayName?.toLowerCase() === query ||
    m.user?.tag?.toLowerCase() === query
  ) || pool.find(m =>
    m.user?.username?.toLowerCase().includes(query) ||
    m.displayName?.toLowerCase().includes(query)
  );

  return found ? { user: found.user || found, member: found } : { user: null, member: null };
}

export function fmtDate(value) {
  if (!value) return "—";
  const ms = value instanceof Date ? value.getTime() : Number(value);
  if (!Number.isFinite(ms)) return "—";
  return `${new Date(ms).toLocaleDateString("fr-FR")} (<t:${Math.floor(ms / 1000)}:R>)`;
}

export function humanDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  const units = [
    ["an", 31557600000],
    ["mois", 2629800000],
    ["jour", 86400000],
    ["h", 3600000],
    ["min", 60000],
  ];
  const parts = [];
  let left = ms;
  for (const [label, size] of units) {
    const amount = Math.floor(left / size);
    if (amount > 0) {
      parts.push(`${amount} ${label}`);
      left -= amount * size;
    }
    if (parts.length === 2) break;
  }
  return parts.length ? parts.join(" ") : "moins d'une minute";
}

export function bestRole(member) {
  if (!member?.roles?.cache) return null;
  return [...member.roles.cache.values()]
    .filter(r => r.name !== "@everyone")
    .sort((a, b) => b.position - a.position)[0] || null;
}
