import {
  loadRpcs,
  saveRpcs,
  parseCreateRpcArgs,
  applyRpcConfig,
} from "../../utils/RpcPresets.js";

export default {
  name: "createrpc",
  description: "Créer un RPC personnalisé",
  usage: 'createrpc "rpcname" "nom" "type" ["details"] ["state"] ["platform"] ["image_url"] ["small_image"] ["large_image_text"] ["small_image_text"] ["button1"] ["button1_url"] ["button2"] ["button2_url"] [timer:1h] [party:2/5[:id]]',
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const parsed = parseCreateRpcArgs(args);
    if (!parsed) return message.channel.send("> Usage: `createrpc <rpcname> <nom> <type> [details] [state] [platform] [image_url] [small_image] [large_text] [small_text] [button1] [url1] [button2] [url2] [timer:1h] [party:2/5:id]`");

    try {
      const data = loadRpcs();
      const existing = data.presets.find(p => p.name.toLowerCase() === parsed.name.toLowerCase());
      if (existing) existing.config = parsed.config;
      else data.presets.push({ name: parsed.name, config: parsed.config, createdAt: new Date().toISOString() });
      data.active = parsed.name;
      saveRpcs(data);

      await applyRpcConfig(client, parsed.config);
      return message.channel.send(`> ✅ RPC \`${parsed.name}\` créé et activé\n> ${parsed.config.name} — ${parsed.config.type}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
