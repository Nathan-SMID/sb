import {
  loadRpcs,
  addRotation,
  activateRotation,
} from "../../utils/RpcPresets.js";

export default {
  name: "rpc4",
  description: "Met 4 RPC différentes en rotation",
  usage: "rpc4",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message) {
    try {
      const names = loadRpcs().presets.slice(0, 4).map(p => p.name);
      if (!names.length) return message.channel.send("> Crée d'abord des RPC avec `createrpc`.");
      addRotation("rotate", "rpc4", names, 30);
      activateRotation("rotate", "rpc4", client);
      return message.channel.send(`> ✅ Rotation 4 RPC activée: ${names.join(", ")}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
