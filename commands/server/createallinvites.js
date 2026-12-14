import { confirmMass } from "../../utils/ModKit.js";
import { createInvite, orderedGuilds, writeJson, short } from "../../utils/ServerKit.js";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export default {
  name: "createallinvites",
  description: "Crée des invitations permanentes pour tous les serveurs où le compte est présent",
  usage: "createallinvites --confirm <guildId>",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 60,

  async execute(client, message, args) {
    if (!await confirmMass(client, message, args, "createallinvites")) return;
    const guilds = orderedGuilds(client).slice(0, 200);
    const invites = [];
    for (const guild of guilds) {
      const channel = [...guild.channels.cache.values()].find(candidate => typeof candidate.createInvite === "function" && candidate.permissionsFor?.(client.user)?.has?.("CREATE_INSTANT_INVITE") !== false);
      if (!channel) continue;
      try {
        const invite = await createInvite(client, channel.id, { max_age: 0, max_uses: 0 });
        invites.push({ guild: guild.name, guildId: guild.id, code: invite.code, url: `https://discord.gg/${invite.code}` });
      } catch (e) {}
      await sleep(250);
    }
    writeJson("allinvites.json", { date: new Date().toISOString(), count: invites.length, invites });
    const preview = invites.slice(0, 20).map(item => `> ${short(item.guild, 40)} — https://discord.gg/${item.code}`).join("\n");
    return message.channel.send(`> ✅ ${invites.length}/${guilds.length} invitation(s) créée(s). Sauvegarde: \`data/allinvites.json\`\n${preview}`);
  },
};
