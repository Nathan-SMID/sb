import { cleanId, validId } from "../../utils/FriendKit.js";
import {
  getActivities,
  isSpotifyActivity,
  applyActivity,
  clearActivity,
  saveActivity,
  readStore,
  formatActivity,
  formatSaved,
} from "../../utils/RobKit.js";

const USAGE = "> Usage: `robspotify <ID> | robspotify save <ID> | robspotify test <ID> | robspotify all <ID> | robspotify list | robspotify set <index|off>`";

function targetId(message, raw, client) {
  const mentioned = message.mentions.users.first()?.id;
  if (mentioned) return mentioned;
  const id = cleanId(raw);
  if (id === "me" || id === "@me") return client.user.id;
  return id;
}

function parseIndex(raw) {
  if (String(raw).toLowerCase() === "off") return "off";
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

async function fetchSpotify(client, message, raw) {
  const id = targetId(message, raw, client);
  if (!id || !validId(id)) return null;
  const all = await getActivities(client, id);
  return { id, list: all.filter(isSpotifyActivity) };
}

export default {
  name: "robspotify",
  description: "Copie et sauvegarde la Spotify RPC d'un utilisateur",
  usage: "robspotify <ID_utilisateur> | robspotify save <ID> | robspotify test <ID> | robspotify all <ID> | robspotify list | robspotify set <index|off>",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    if (!sub) return message.channel.send(USAGE);

    try {
      if (sub === "list") return message.channel.send(formatSaved("spotify"));

      if (sub === "set") {
        const value = parseIndex(args[1]);
        if (value === null) return message.channel.send(USAGE);
        if (value === "off") {
          await clearActivity(client);
          return message.channel.send("> ✅ Spotify RPC désactivée.");
        }
        const saved = readStore("spotify").find(entry => entry.index === value);
        if (!saved) return message.channel.send("> Index introuvable.");
        const ok = await applyActivity(client, saved.activity);
        if (!ok) return message.channel.send("> ❌ Application impossible.");
        return message.channel.send(`> ✅ Spotify RPC #${value} appliquée.`);
      }

      if (sub === "save") {
        const fetched = await fetchSpotify(client, message, args[1]);
        if (!fetched) return message.channel.send(USAGE);
        if (!fetched.list.length) return message.channel.send("> Aucune Spotify RPC trouvée.");
        const entry = saveActivity("spotify", fetched.id, fetched.list[0]);
        return message.channel.send(`> ✅ Spotify RPC sauvegardée #${entry.index}\n${formatActivity(entry.activity)}`);
      }

      if (sub === "test") {
        const fetched = await fetchSpotify(client, message, args[1]);
        if (!fetched) return message.channel.send(USAGE);
        if (!fetched.list.length) return message.channel.send("> Aucune Spotify RPC trouvée.");
        return message.channel.send(`> Aperçu Spotify RPC — ${fetched.id}\n${formatActivity(fetched.list[0])}`);
      }

      if (sub === "all") {
        const fetched = await fetchSpotify(client, message, args[1]);
        if (!fetched) return message.channel.send(USAGE);
        if (!fetched.list.length) return message.channel.send("> Aucune Spotify RPC trouvée.");
        const list = fetched.list.slice(0, 10);
        const entries = list.map(activity => saveActivity("spotify", fetched.id, activity));
        const ok = await applyActivity(client, entries[0].activity);
        return message.channel.send(`> ✅ ${entries.length} Spotify RPC sauvegardée(s) — #${entries.map(e => e.index).join(", ")}\n${ok ? "Première appliquée." : "Application impossible."}`);
      }

      const fetched = await fetchSpotify(client, message, sub);
      if (!fetched) return message.channel.send(USAGE);
      if (!fetched.list.length) return message.channel.send("> Aucune Spotify RPC trouvée.");
      const entry = saveActivity("spotify", fetched.id, fetched.list[0]);
      const ok = await applyActivity(client, entry.activity);
      return message.channel.send(`> ✅ Spotify RPC copiée et sauvegardée #${entry.index}${ok ? "" : " (application impossible)"}\n${formatActivity(entry.activity)}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
