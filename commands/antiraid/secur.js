import { loadState } from "../../utils/AntiRaid.js";

export default {
  name: "secur",
  description: "Statut des protections antiraid",
  usage: "secur",
  category: "antiraid",
  cooldown: 2,
  async execute(client, message) {
    const s = loadState();
    const on = b => b ? "✅ ON" : "❌ OFF";
    const lines = [
      "> **Sécurité**",
      `> anti-@everyone: ${on(s.antieveryone)}`,
      `> anti-insulte: ${on((s.antiinsulte || []).length > 0)} (${(s.antiinsulte || []).length})`,
      `> anti-lien: ${s.antilink || "off"}`,
      `> mass mention: ${on(s.antimassmention?.enabled)} (limite ${s.antimassmention?.limit})`,
      `> mass ping: ${on(s.antimassping?.enabled)} (limite ${s.antimassping?.limit})`,
      `> antispam: ${on(s.antispam?.enabled)} (${s.antispam?.max}/${s.antispam?.window}s)`,
      `> antiwebhook: ${on(s.antiwebhook)}`,
    ];
    return message.channel.send(lines.join("\n"));
  },
};
