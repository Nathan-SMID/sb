import { applyPreset, findRpc, formatRpcs } from "../../utils/RpcPresets.js";

export default {
  name: "setrpc",
  description: "Activer un RPC",
  usage: "setrpc <nom>",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const name = args.join(" ").trim();
    if (!name) return message.channel.send("> Usage: `setrpc <nom>`");

    try {
      if (!findRpc(name)) return message.channel.send(["> RPC introuvable.", formatRpcs()].join("\n"));
      await applyPreset(client, "rpc", name);
      return message.channel.send(`> ✅ RPC \`${name}\` activé.`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
