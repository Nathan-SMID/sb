import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "userping",
  description: "Ping un utilisateur via son ID",
  usage: "userping <userID> [message]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: `userping <userID> [message]`");
    const text = args.slice(1).join(" ").trim().slice(0, 1500);
    return message.channel.send(`> <@${id}>${text ? ` ${text}` : ""}`);
  },
};
