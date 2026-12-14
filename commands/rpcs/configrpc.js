import RpcManager from "../../utils/RpcManager.js";
import {
  normalizeRpcConfig,
  defaultRpc,
  applyRpcConfig,
  parseTimer,
  parseParty,
} from "../../utils/RpcPresets.js";

const FIELDS = "name|type|details|state|platform|image|small_image|large_text|small_text|button1|button1_url|button2|button2_url|timer|party|app";

export default {
  name: "configrpc",
  description: "Configurer le RPC actif",
  usage: `configrpc <${FIELDS}> <valeur>`,
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const field = String(args[0] || "").toLowerCase();
    const value = args.slice(1).join(" ").trim();
    if (!value) return message.channel.send(`> Usage: \`configrpc <${FIELDS}> <valeur>\``);

    try {
      const current = (await RpcManager.loadConfig?.().catch(() => null)) || RpcManager.getCurrentConfig?.() || {};
      const cfg = normalizeRpcConfig(current.rpc?.default || defaultRpc());

      switch (field) {
        case "name": cfg.name = value; break;
        case "type": cfg.type = value.toUpperCase(); break;
        case "details": cfg.details = value; break;
        case "state": cfg.state = value; break;
        case "platform":
          cfg.platform = value;
          cfg.assets.small_text = `Sur ${value}`;
          break;
        case "image": cfg.assets.large_image = value; break;
        case "small_image": cfg.assets.small_image = value; break;
        case "large_text": cfg.assets.large_text = value; break;
        case "small_text": cfg.assets.small_text = value; break;
        case "button1": cfg.buttons[0] = { ...(cfg.buttons[0] || {}), label: value }; break;
        case "button1_url": cfg.buttons[0] = { ...(cfg.buttons[0] || {}), url: value }; break;
        case "button2": cfg.buttons[1] = { ...(cfg.buttons[1] || {}), label: value }; break;
        case "button2_url": cfg.buttons[1] = { ...(cfg.buttons[1] || {}), url: value }; break;
        case "timer": cfg.timestamps = parseTimer(value); break;
        case "party": cfg.party = parseParty(value); break;
        case "app": cfg.application_id = value; break;
        default: return message.channel.send(`> Champ inconnu. Champs: \`${FIELDS}\``);
      }

      cfg.buttons = cfg.buttons.filter(b => b?.label || b?.url).slice(0, 2);
      await applyRpcConfig(client, cfg);
      return message.channel.send(`> ✅ \`${field}\` mis à jour: ${value}`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
