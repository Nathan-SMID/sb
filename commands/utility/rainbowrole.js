import { cleanId } from "../../utils/SelfKit.js";
import { robApi } from "../../utils/RobKit.js";

const jobs = new Map();
const COLORS = [0xFF0000, 0xFF7F00, 0xFFFF00, 0x00FF00, 0x0000FF, 0x4B0082, 0x9400D3];
const MIN_DELAY = 1000;
const MAX_DELAY = 60000;

export default {
  name: "rainbowrole",
  description: "Créer un rôle arc-en-ciel",
  usage: "rainbowrole start <role_id|@role> [delay] --confirm | rainbowrole stop <role_id|@role>",
  category: "utility",
  rank: 1,
  type: "server_only",
  permissions: ["ManageRoles"],
  cooldown: 10,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const sub = String(args[0] || "").toLowerCase();
    const roleId = message.mentions?.roles?.first()?.id || cleanId(args[1]);
    if (!roleId) return message.channel.send("> Usage: `rainbowrole start <role> [delay] --confirm | rainbowrole stop <role>`");

    if (sub === "stop") {
      const timer = jobs.get(roleId);
      if (timer) clearInterval(timer);
      jobs.delete(roleId);
      return message.channel.send("> ✅ Arc-en-ciel arrêté.");
    }
    if (sub !== "start") {
      return message.channel.send("> Usage: `rainbowrole start <role> [delay] --confirm | rainbowrole stop <role>`");
    }
    if (!args.includes("--confirm")) {
      return message.channel.send(`> ⚠️ Modification continue du rôle. Confirme avec \`${client.prefix}rainbowrole start <role> --confirm\`.`);
    }
    const delayArg = args.find(arg => /^\d+(ms|s)?$/i.test(arg));
    const parsed = parseInt(delayArg, 10) || 5000;
    const delay = Math.min(Math.max(parsed, MIN_DELAY), MAX_DELAY);
    const info = await robApi(client, "GET", `/guilds/${message.guild.id}/roles`);
    if (!Array.isArray(info.data) || !info.data.some(role => role.id === roleId)) {
      return message.channel.send("> ❌ Rôle introuvable.");
    }
    if (jobs.has(roleId)) clearInterval(jobs.get(roleId));
    let index = 0;
    const run = async () => {
      const color = COLORS[index % COLORS.length];
      index++;
      try {
        await robApi(client, "PATCH", `/guilds/${message.guild.id}/roles/${roleId}`, { color });
      } catch (e) {}
    };
    await run();
    jobs.set(roleId, setInterval(() => Promise.resolve(run()).catch(() => {}), delay));
    return message.channel.send(`> ✅ Rôle <@&${roleId}> en arc-en-ciel (${delay}ms).`);
  },
};
