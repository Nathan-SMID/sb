import { loadStore, saveStore } from "../../utils/SelfKit.js";

const BADGES = {
  STAFF: 1n, PARTNER: 2n, HYPESQUAD: 4n, BUG_HUNTER_1: 8n,
  HYPESQUAD_BRAVERY: 64n, HYPESQUAD_BRILLIANCE: 128n, HYPESQUAD_BALANCE: 256n,
  EARLY_SUPPORTER: 512n, BUG_HUNTER_2: 16384n, VERIFIED_BOT: 65536n,
  VERIFIED_DEVELOPER: 131072n, CERTIFIED_MODERATOR: 262144n, ACTIVE_DEVELOPER: 4194304n,
};

function flagsOf(user) {
  const value = user?.flags?.bitfield ?? user?.flags ?? 0;
  try { return BigInt(value); } catch (e) { return 0n; }
}

export default {
  name: "badges",
  description: "Gère les badges du profil (ordre d'affichage, masquage)",
  usage: "badges [list|hide <id...>|unhide <id...>|order <id...>]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore("badges.json", { hidden: [], order: [] });
    if (sub === "hide" || sub === "unhide" || sub === "order") {
      const ids = args.slice(1).map(String);
      if (!ids.length) return message.channel.send("> IDs manquants.");
      if (sub === "hide") data.hidden = [...new Set([...data.hidden, ...ids])];
      if (sub === "unhide") data.hidden = data.hidden.filter(id => !ids.includes(id));
      if (sub === "order") data.order = ids.slice(0, 20);
      saveStore("badges.json", data);
      return message.channel.send("> ✅ Badges mis à jour.");
    }
    const bits = flagsOf(client.user);
    const visible = Object.entries(BADGES)
      .filter(([name, bit]) => (bits & bit) === bit && !data.hidden.includes(name))
      .map(([name]) => name);
    if (!visible.length) return message.channel.send("> Aucun badge visible.");
    const ordered = data.order.length ? [...visible].sort((a, b) => data.order.indexOf(a) - data.order.indexOf(b)) : visible;
    return message.channel.send(`> **Badges (${ordered.length})**\n> ${ordered.join("\n> ")}`);
  },
};
