import { resolveTarget } from "../../utils/UserInfo.js";
import { convertPermission } from "../../utils/functions.js";

export default {
  name: "permcalc",
  description: "Calcule les permissions effectives d'un membre dans le salon",
  aliases: ["permscalc", "permcalcchan"],
  usage: "permcalc [@membre]",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const { user, member } = resolveTarget(client, message, args.join(" ").trim());
    const target = member || message.member;

    if (!target) return message.channel.send("> ❌ Membre introuvable.");

    if (typeof message.channel.permissionsFor !== "function") {
      return message.channel.send("> ⚠️ Calcul des permissions indisponible dans ce contexte.");
    }

    const perms = message.channel.permissionsFor(target);
    if (!perms) return message.channel.send("> ⚠️ Permissions non calculables (cache incomplet).");

    const list = perms.toArray ? perms.toArray() : [];
    const label = p => (typeof convertPermission === "function" ? convertPermission(p) : p);

    await message.channel.send(
      `> 🛡️ **${target.displayName || user?.username}** dans #${message.channel.name}\n` +
        `> ${list.length} permission(s) :\n` +
        (list.length
          ? list.slice(0, 30).map(p => `> • ${label(p)}`).join("\n")
          : "> Aucune permission explicite.")
    );
  },
};
