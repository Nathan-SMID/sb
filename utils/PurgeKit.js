// Supprime les messages d'un salon correspondant à un prédicat.
// Renvoie { deleted, scanned }.
export async function purgeMatching(message, predicate, limit = 100) {
  const cap = Math.min(Math.max(limit, 1), 100);
  const fetched = await message.channel.messages.fetch({ limit: cap + 1 });
  const targets = fetched.filter(m => m.id !== message.id && predicate(m));

  let deleted = 0;
  for (const m of targets.values()) {
    try {
      await m.delete();
      deleted++;
    } catch {
      // message déjà supprimé / permissions
    }
  }
  return { deleted, scanned: fetched.size };
}
