import { cleanId } from "../../utils/SelfKit.js";
import { robApi } from "../../utils/RobKit.js";
import { sleep } from "../../utils/ToolKit.js";

export default {
  name: "deletegrp",
  description: "Supprime à distance tous tes messages envoyés dans un groupe (par ID)",
  usage: "deletegrp <id_groupe> [limite] --confirm [delay]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 60,

  async execute(client, message, args) {
    const groupId = cleanId(args[0]);
    if (!groupId) return message.channel.send("> Usage: `deletegrp <id_groupe> [limite] --confirm`");
    if (!args.includes("--confirm")) {
      return message.channel.send(`> ⚠️ Suppression massive. Confirme avec \`${client.prefix}deletegrp ${groupId} --confirm\`.`);
    }
    const limitArg = args.find(arg => /^\d+$/.test(arg));
    const limit = Math.min(Math.max(parseInt(limitArg, 10) || 50, 1), 100);
    const delayArg = args.find(arg => /^\d+(ms|s)?$/i.test(arg) && arg !== limitArg);
    const delay = Math.min(Math.max(parseInt(delayArg, 10) || 250, 100), 5000);

    const info = await robApi(client, "GET", `/channels/${groupId}`);
    if (info.status < 200 || info.status >= 300) return message.channel.send("> ❌ Groupe introuvable.");
    if (info.data?.type !== 3) return message.channel.send("> ❌ Ce salon n’est pas un groupe DM.");

    const res = await robApi(client, "GET", `/channels/${groupId}/messages?limit=${limit}`);
    if (res.status < 200 || res.status >= 300) return message.channel.send(`> ❌ HTTP ${res.status}`);
    const messages = (Array.isArray(res.data) ? res.data : []).filter(msg => msg.author?.id === client.user.id);
    let deleted = 0;
    for (const msg of messages) {
      try {
        const out = await robApi(client, "DELETE", `/channels/${groupId}/messages/${msg.id}`);
        if (out.status >= 200 && out.status < 300) deleted++;
      } catch (e) {}
      await sleep(delay);
    }
    return message.channel.send(`> ✅ ${deleted}/${messages.length} message(s) supprimé(s) dans le groupe \`${groupId}\`.`);
  },
};
