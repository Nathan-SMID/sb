import { cleanId, formatPage } from "../../utils/ServerKit.js";
import { robApi } from "../../utils/RobKit.js";

export default {
  name: "showrole",
  description: "Affiche une liste des membres possédant le rôle spécifié dans le serveur spécifié",
  usage: "showrole <IDserveur> <IDrole>",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const guildId = cleanId(args[0]);
    const roleId = cleanId(args[1]);
    if (!guildId || !roleId) return message.channel.send("> Usage: `showrole <IDserveur> <IDrole>`");
    try {
      const guild = client.guilds.cache.get(guildId);
      let ids = [];
      if (guild) {
        ids = [...guild.members.cache.values()]
          .filter(member => member.roles?.cache?.has?.(roleId) || member._roles?.includes(roleId))
          .map(member => member.id);
      } else {
        const response = await robApi(client, "GET", `/guilds/${guildId}/members?limit=1000`);
        if (response.status < 200 || response.status >= 300) throw new Error(`HTTP ${response.status}`);
        ids = (Array.isArray(response.data) ? response.data : [])
          .filter(member => (member.roles || []).includes(roleId))
          .map(member => member.user?.id)
          .filter(Boolean);
      }
      if (!ids.length) return message.channel.send("> Aucun membre avec ce rôle.");
      const lines = ids.slice(0, 200).map((id, index) => `${index + 1}. <@${id}> — \`${id}\``);
      return message.channel.send([`> **${ids.length} membre(s)**`, formatPage(lines, 1, 1, "")].join("\n"));
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
