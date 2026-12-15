import { recordStatus } from "../utils/TrackerKit.js";

export default {
  name: "presenceUpdate",
  once: false,

  execute: async (client, oldPresence, newPresence) => {
    try {
      const user = newPresence?.user || oldPresence?.user;
      if (!user || user.bot) return;
      const gid = newPresence?.guild?.id || oldPresence?.guild?.id;
      if (!gid) return;

      const next = newPresence?.activities?.[0]?.name || "inactif";
      const previous = oldPresence?.activities?.[0]?.name || "inactif";
      if (next === previous) return;
      recordStatus(gid, user.id, user.tag, next);
    } catch {
      // suivi ignoré
    }
  },
};
