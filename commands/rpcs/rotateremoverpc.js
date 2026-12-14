import { removeRotation, formatRotations } from "../../utils/RpcPresets.js";

export default {
  name: "rotateremoverpc",
  description: "Supprimer une rotation RPC",
  usage: "rotateremoverpc [preset]",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const name = args.join(" ").trim();
    if (!name) return message.channel.send(formatRotations());
    const ok = removeRotation("rotate", name);
    return message.channel.send(ok ? `> ✅ Rotation \`${name}\` supprimée.` : "> Rotation introuvable.");
  },
};
