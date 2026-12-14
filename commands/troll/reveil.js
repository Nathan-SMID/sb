import { cleanId } from "../../utils/SelfKit.js";
import { sleep } from "../../utils/TrollKit.js";

export default {
  name: "reveil",
  description: "Déplace un utilisateur dans plusieurs salons vocaux vides, puis le ramène.",
  usage: "reveil <@user|ID> <nombre>",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    const count = Math.min(Math.max(parseInt(args[1], 10) || 3, 1), 10);
    if (!id) return message.channel.send("> Usage: `reveil <@user|ID> <nombre>`");
    const member = await message.guild.members.fetch(id).catch(() => null);
    if (!member?.voice?.channelId) return message.channel.send("> Utilisateur pas en vocal.");
    const original = member.voice.channelId;
    const empties = message.guild.channels.cache
      .filter(ch => ch.type === 2 && ch.id !== original && (ch.members?.size || 0) === 0)
      .map(ch => ch.id)
      .slice(0, count);
    if (!empties.length) return message.channel.send("> Aucun salon vocal vide trouvé.");

    for (const chId of empties) {
      try { await member.voice.setChannel(chId); } catch (e) {}
      await sleep(1200);
    }
    try { await member.voice.setChannel(original); } catch (e) {}
    return message.channel.send(`> ✅ Réveil fait (${empties.length} déplacements), retour dans <#${original}>.`);
  },
};
