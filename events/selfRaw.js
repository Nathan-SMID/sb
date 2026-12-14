import { api } from "../utils/FriendKit.js";
import { loadStore } from "../utils/SelfKit.js";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function incomingId(packet) {
  const data = packet.d || {};
  const type = data.type ?? data.user?.type ?? data.relationship?.type;
  if (Number(type) !== 3 && type !== "INCOMING_REQUEST") return null;
  return data.user?.id || data.id || data.user_id || data.userId || null;
}

export default {
  name: "raw",
  once: false,

  async execute(client, packet) {
    if (packet?.t !== "RELATIONSHIP_ADD") return;
    const id = incomingId(packet);
    if (!id) return;

    try {
      const config = loadStore("autoaccept.json", { enabled: false, whitelist: [], blacklist: [], delay: 0 });
      if (!config.enabled) return;
      if ((config.blacklist || []).includes(id)) return;
      if ((config.whitelist || []).length && !config.whitelist.includes(id)) return;

      const delay = Math.min(Math.max(Number(config.delay) || 0, 0), 3600);
      if (delay) await sleep(delay * 1000);

      const current = loadStore("autoaccept.json", { enabled: false, whitelist: [], blacklist: [], delay: 0 });
      if (!current.enabled || (current.blacklist || []).includes(id)) return;
      await api(client, "PUT", `/users/@me/relationships/${id}`, { type: 1 });
    } catch (e) {}
  },
};
