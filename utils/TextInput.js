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

// Si les arguments ont perdu les retours à la ligne, reprend le contenu brut du message.
export function multilineText(message, args) {
  const joined = (args || []).join(" ");
  if (joined.includes("\n")) return joined;
  const content = typeof message.content === "string" ? message.content : "";
  const newline = content.indexOf("\n");
  if (newline !== -1) return content.slice(newline + 1);
  return joined;
}
