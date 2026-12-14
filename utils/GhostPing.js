const recent = new Map(); // messageId -> { content, mentions, authorTag, timestamp, channelId }
const WINDOW_MS = 60_000;

export function recordMessage(message) {
  if (!message?.id || !message.author) return;
  if (!message.mentions || message.mentions.users.size === 0) return;
  recent.set(message.id, {
    content: message.content || "",
    mentions: message.mentions.users.map(u => `${u.username}#${u.discriminator}`),
    authorTag: message.author.tag,
    channelId: message.channel.id,
    timestamp: Date.now(),
  });
  const cutoff = Date.now() - WINDOW_MS;
  for (const [id, data] of recent) if (data.timestamp < cutoff) recent.delete(id);
}

export function checkDeleted(messageId) {
  return recent.get(messageId) || null;
}
