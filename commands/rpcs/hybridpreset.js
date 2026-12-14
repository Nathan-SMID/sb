import {
  applyHybrid,
  disableHybrid,
  formatRpcs,
  formatSpotify,
} from "../../utils/RpcPresets.js";

export default {
  name: "hybridpreset",
  description: "S3LFAZUR + un preset RPC",
  usage: "hybridpreset <preset|off|list>",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    try {
      if (sub === "off") {
        await disableHybrid(client);
        return message.channel.send("> ✅ Hybrid désactivé.");
      }
      if (sub === "list") {
        return message.channel.send(["> **Presets disponibles**", formatRpcs(), formatSpotify()].join("\n"));
      }
      if (!sub) return message.channel.send("> Usage: `hybridpreset <preset|off|list>`");

      const name = args.join(" ").trim();
      const ok = await applyHybrid(client, name);
      if (!ok) return message.channel.send("> Preset introuvable.");
      return message.channel.send(`> ✅ S3LFAZUR + \`${name}\` activés.`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
