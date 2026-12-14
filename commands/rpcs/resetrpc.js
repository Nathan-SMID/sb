import {
  defaultRpc,
  applyRpcConfig,
  stopAllRotations,
  saveHybrid,
  loadRotate,
  saveRotate,
  loadMulti,
  saveMulti,
} from "../../utils/RpcPresets.js";

export default {
  name: "resetrpc",
  description: "Remettre le RPC par défaut",
  usage: "resetrpc [normal|whitelist|danger|owner|helper|créateur] [platform]",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const level = args[0] || "normal";
    const platform = args.slice(1).join(" ").trim();

    try {
      stopAllRotations();
      saveHybrid({ preset: null, active: false });
      for (const [load, save] of [[loadRotate, saveRotate], [loadMulti, saveMulti]]) {
        const data = load();
        data.active = null;
        save(data);
      }
      await applyRpcConfig(client, defaultRpc(level, platform));
      return message.channel.send(`> ✅ RPC reset — niveau \`${level}\`${platform ? `, plateforme \`${platform}\`` : ""}.`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
