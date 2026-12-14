// Récupère le texte depuis les arguments ou depuis le message auquel on répond.
export async function getText(message, args) {
  let text = (args || []).join(" ").trim();
  if (!text && message.reference?.messageId) {
    const ref = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
    text = ref?.content || "";
  }
  return text;
}

export function uniq(arr) {
  return [...new Set(arr)];
}
