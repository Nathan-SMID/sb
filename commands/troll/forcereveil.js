import { cleanId } from "../../utils/SelfKit.js";
import { sleep } from "../../utils/TrollKit.js";

export default {
  name: "forcereveil",
  description: "Déplace un utilisateur dans différents salons vocaux vides.",
  usage: "forcereveil <@user|ID>",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 15,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: `forcereveil <@user|ID>`");
    const member = await message.guild.members.fetch(id).catch(() => null);
    if (!member?.voice?.channelId) return message.channel.send("> Utilisateur pas en vocal.");
    const channels = message.guild.channels.cache
      .filter(ch => ch.type === 2)
      .map(ch => ch.id)
      .filter(chId => chId !== member.voice.channelId);
    if (!channels.length) return message.channel.send("> Aucun autre salon vocal.");

    const picks = channels.sort(() => Math.random() - 0.5).slice(0, 8);
    let moved = 0;
    for (const chId of picks) {
      try {
        await member.voice.setChannel(chId);
        moved++;
      } catch (e) {}
      await sleep(800);
      if (!member.voice?.channelId) break;
    }
    return message.channel.send(`> ✅ Forcereveil terminé (${moved} déplacements).`);
  },
};
