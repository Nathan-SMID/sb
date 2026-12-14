import { durationMs } from "../../utils/SelfKit.js";

export default {
  name: "deco",
  description: "Se déconnecter automatiquement du SelfBot",
  usage: "deco <raison> --confirm",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 30,

  async execute(client, message, args) {
    const reason = args.filter(arg => arg !== "--confirm").join(" ").trim();
    if (!reason) return message.channel.send("> Usage: `deco <raison> --confirm`");
    if (!args.includes("--confirm")) return message.channel.send(`> ⚠️ Déconnexion programmée (\`${reason}\`). Confirme avec \`${client.prefix}deco ${reason} --confirm\``);
    await message.channel.send(`> ✅ Déconnexion programmée: ${reason}`);
    setTimeout(async () => {
      try { await client.destroy?.(); } catch (e) {}
    }, 3000);
  },
};
