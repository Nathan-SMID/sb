import { cleanId } from "../../utils/SelfKit.js";
import { loadTroll, saveTroll } from "../../utils/TrollKit.js";

export default {
  name: "laisse",
  description: "Déplace constamment les utilisateurs ciblés vers votre salon vocal.",
  usage: "laisse <ID|@user>",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const me = message.guild.members?.cache?.get(client.user?.id);
    const myChannel = me?.voice?.channelId;
    if (!myChannel) return message.channel.send("> Tu dois être en vocal.");
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: `laisse <ID|@user>`");
    const data = loadTroll();
    if (!data.laisse) data.laisse = {};
    data.laisse[message.guild.id] = { targetId: id, channelId: myChannel, active: true };
    saveTroll(data);
    return message.channel.send(`> ✅ Laisse activé pour <@${id}> vers <#${myChannel}>.`);
  },
};
