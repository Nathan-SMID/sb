import fs from "fs";
import path from "path";
import { api } from "../../utils/FriendKit.js";
import { orderedGuilds } from "../../utils/ServerKit.js";
import { robApi } from "../../utils/RobKit.js";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const PARTS = ["servers", "friends", "relations", "dms", "profile", "all", "stop"];

export default {
  name: "resetaccount",
  description: "Nettoie le compte : serveurs, amis, blocages, MP et profil",
  usage: "resetaccount [servers|friends|relations|dms|profile|all|stop] [confirm]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 120,

  async execute(client, message, args) {
    const part = String(args[0] || "").toLowerCase();
    if (!PARTS.includes(part)) return message.channel.send(`> Parties: ${PARTS.join(", ")}`);
    if (part === "stop") {
      fs.writeFileSync(path.join(process.cwd(), "data", "reset-stop.json"), "true");
      return message.channel.send("> ✅ Arrêt demandé.");
    }
    if (!args.includes("confirm")) return message.channel.send(`> ⚠️ Nettoyage \`${part}\` massif. Ajoute \`confirm\`.`);
    const stopFile = path.join(process.cwd(), "data", "reset-stop.json");
    try { fs.unlinkSync(stopFile); } catch (e) {}
    const stopped = () => fs.existsSync(stopFile);
    const counts = {};

    if (part === "servers" || part === "all") {
      let done = 0;
      for (const guild of orderedGuilds(client).slice(0, 500)) {
        if (stopped()) break;
        try { await guild.leave(); done++; } catch (e) {}
        await sleep(600);
      }
      counts.servers = done;
    }
    if (part === "friends" || part === "all") {
      let done = 0;
      const relations = [...(client.relationships?.cache?.values() || [])].filter(relation => relation.type === 1).slice(0, 2000);
      for (const relation of relations) {
        if (stopped()) break;
        try { await api(client, "DELETE", `/users/@me/relationships/${relation.id}`); done++; } catch (e) {}
        await sleep(300);
      }
      counts.friends = done;
    }
    if (part === "relations" || part === "all") {
      let done = 0;
      const relations = [...(client.relationships?.cache?.values() || [])].filter(relation => [2, 3, 4].includes(relation.type)).slice(0, 2000);
      for (const relation of relations) {
        if (stopped()) break;
        try { await api(client, "DELETE", `/users/@me/relationships/${relation.id}`); done++; } catch (e) {}
        await sleep(300);
      }
      counts.relations = done;
    }
    if (part === "dms" || part === "all") {
      let done = 0;
      const channels = [...client.channels.cache.values()].filter(channel => channel.type === "DM").slice(0, 1000);
      for (const channel of channels) {
        if (stopped()) break;
        try { await api(client, "DELETE", `/channels/${channel.id}`); done++; } catch (e) {}
        await sleep(250);
      }
      counts.dms = done;
    }
    if (part === "profile" || part === "all") {
      try {
        await robApi(client, "PATCH", "/users/@me", { username: client.user.username, bio: "", banner: null });
        counts.profile = 1;
      } catch (e) {
        counts.profile = 0;
      }
    }
    return message.channel.send(`> ✅ Nettoyage terminé: ${Object.entries(counts).map(([key, value]) => `${key}=${value}`).join(" ") || "aucun"}`);
  },
};
