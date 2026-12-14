import {
  findRpc,
  applyHybrid,
  disableHybrid,
  formatRpcs,
} from "../../utils/RpcPresets.js";

export default {
  name: "hybridrpc",
  description: "S3LFAZUR + un RPC personnalisé",
  usage: "hybridrpc <rpcname|off>",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const name = args.join(" ").trim();
    if (!name) return message.channel.send("> Usage: `hybridrpc <rpcname|off>`");

    try {
      if (name.toLowerCase() === "off") {
        await disableHybrid(client);
        return message.channel.send("> ✅ Hybrid désactivé.");
      }
      if (!findRpc(name)) {
        return message.channel.send(["> RPC introuvable.", formatRpcs()].join("\n"));
      }
      const ok = await applyHybrid(client, name);
      if (!ok) return message.channel.send("> ❌ Application impossible.");
      return message.channel.send(`> ✅ S3LFAZUR + \`${name}\` activés.`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
