export async function confirmMass(client, message, args, label) {
  const gid = message.guild?.id;
  if (args[0] === "--confirm" && args[1] === gid) return true;
  await message.channel.send(`> ⚠️ \`${label}\` est massif. Confirme avec \`${client.prefix}${label} --confirm ${gid}\``);
  return false;
}

export async function bulk(list, fn, cap = 200) {
  let done = 0;
  for (const item of [...list].slice(0, cap)) {
    try { await fn(item); done++; } catch (e) {}
    await new Promise(r => setTimeout(r, 120));
  }
  return done;
}

export function resolveMember(message, arg) {
  return message.mentions.members.first() || (arg && /^\d{15,20}$/.test(arg) ? message.guild.members.cache.get(arg) : null);
}

export function resolveRole(message, arg) {
  return message.mentions.roles.first() || (arg && /^\d{15,20}$/.test(arg) ? message.guild.roles.cache.get(arg) : null);
}

export function resolveChannel(message, arg) {
  return message.mentions.channels.first() || (arg && /^\d{15,20}$/.test(arg) ? message.guild.channels.cache.get(arg) : message.channel);
}
