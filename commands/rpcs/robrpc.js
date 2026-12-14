import { cleanId, validId } from "../../utils/FriendKit.js";
import {
  getActivities,
  applyActivity,
  clearActivity,
  saveActivity,
  readStore,
  formatActivity,
  formatSaved,
} from "../../utils/RobKit.js";

const USAGE = "> Usage: `robrpc <ID> | robrpc save <ID> | robrpc test <ID> | robrpc all <ID> | robrpc list | robrpc set <index|off> | robrpc setall <index>`";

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

async function fetchList(client, message, raw) {
  const id = targetId(message, raw, client);
  if (!id || !validId(id)) return null;
  return { id, list: await getActivities(client, id) };
}

export default {
  name: "robrpc",
  description: "Copie et sauvegarde la RPC d'un utilisateur",
  usage: "robrpc <ID_utilisateur> | robrpc save <ID> | robrpc test <ID> | robrpc all <ID> | robrpc list | robrpc set <index|off> | robrpc setall <index>",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    if (!sub) return message.channel.send(USAGE);

    try {
      if (sub === "list") return message.channel.send(formatSaved("rpc"));

      if (sub === "set" || sub === "setall") {
        const value = parseIndex(args[1]);
        if (value === null) return message.channel.send(USAGE);

        if (value === "off") {
          await clearActivity(client);
          if (sub === "setall" && client.rpcManager) {
            const current = (await client.rpcManager.loadConfig?.().catch(() => null)) || client.rpcManager.getCurrentConfig?.() || {};
            current.rpc = { ...(current.rpc || {}), enabled: false };
            await client.rpcManager.saveConfig(current);
            client.rpcManager.updateConfig(current);
          }
          return message.channel.send("> ✅ RPC désactivée.");
        }

        const saved = readStore("rpc").find(entry => entry.index === value);
        if (!saved) return message.channel.send("> Index introuvable.");
        const ok = await applyActivity(client, saved.activity, sub === "setall");
        if (!ok) return message.channel.send("> ❌ Application impossible.");
        return message.channel.send(`> ✅ RPC #${value} appliquée${sub === "setall" ? " et enregistrée" : ""}.`);
      }

      if (sub === "save") {
        const fetched = await fetchList(client, message, args[1]);
        if (!fetched) return message.channel.send(USAGE);
        if (!fetched.list.length) return message.channel.send("> Aucune RPC trouvée.");
        const entry = saveActivity("rpc", fetched.id, fetched.list[0]);
        return message.channel.send(`> ✅ RPC sauvegardée #${entry.index}\n${formatActivity(entry.activity)}`);
      }

      if (sub === "test") {
        const fetched = await fetchList(client, message, args[1]);
        if (!fetched) return message.channel.send(USAGE);
        if (!fetched.list.length) return message.channel.send("> Aucune RPC trouvée.");
        return message.channel.send(`> Aperçu RPC — ${fetched.id}\n${formatActivity(fetched.list[0])}`);
      }

      if (sub === "all") {
        const fetched = await fetchList(client, message, args[1]);
        if (!fetched) return message.channel.send(USAGE);
        if (!fetched.list.length) return message.channel.send("> Aucune RPC trouvée.");
        const list = fetched.list.slice(0, 10);
        const entries = list.map(activity => saveActivity("rpc", fetched.id, activity));
        const ok = await applyActivity(client, entries[0].activity);
        return message.channel.send(`> ✅ ${entries.length} RPC sauvegardée(s) — #${entries.map(e => e.index).join(", ")}\n${ok ? "Première appliquée." : "Application impossible."}`);
      }

      const fetched = await fetchList(client, message, sub);
      if (!fetched) return message.channel.send(USAGE);
      if (!fetched.list.length) return message.channel.send("> Aucune RPC trouvée.");
      const entry = saveActivity("rpc", fetched.id, fetched.list[0]);
      const ok = await applyActivity(client, entry.activity);
      return message.channel.send(`> ✅ RPC copiée et sauvegardée #${entry.index}${ok ? "" : " (application impossible)"}\n${formatActivity(entry.activity)}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
