import { cleanId } from "../../utils/SelfKit.js";
import { loadTroll, saveTroll } from "../../utils/TrollKit.js";

export default {
  name: "lockuser",
  description: "Déplace un utilisateur vers un salon vocal et le bloque.",
  usage: "lockuser <ID> <CHANNEL_ID>",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    const channelId = message.mentions?.channels?.first()?.id || cleanId(args[1]);
    if (!id || !channelId) return message.channel.send("> Usage: `lockuser <ID> <CHANNEL_ID>`");
    const data = loadTroll();
    if (!data.lockuser) data.lockuser = {};
    data.lockuser[message.guild.id] = { targetId: id, channelId, active: true };
    saveTroll(data);
    try {
      const member = await message.guild.members.fetch(id).catch(() => null);
      if (member?.voice?.channelId) await member.voice.setChannel(channelId).catch(() => {});
    } catch (e) {}
    return message.channel.send(`> ✅ Lockuser <@${id}> → <#${channelId}>.`);
  },
};
