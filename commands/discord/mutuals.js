import { resolveTarget } from "../../utils/UserInfo.js";

export default {
  name: "mutuals",
  description: "Serveurs en commun avec un utilisateur",
  aliases: ["mutualservers", "communs"],
  usage: "mutuals [@user|id]",
  category: "discord",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const { user } = resolveTarget(client, message, args.join(" ").trim());
    if (!user) return message.channel.send("> ❌ Utilisateur introuvable.");

    const guilds = [...(client.guilds?.cache?.values?.() || [])];

    let found = guilds.filter(g => g.members?.cache?.has(user.id));

    if (!found.length) {
      const checks = await Promise.all(
        guilds.slice(0, 60).map(g =>
          g.members?.fetch
            ? g.members.fetch(user.id).then(m => (m ? g : null)).catch(() => null)
            : Promise.resolve(null)
        )
      );
      found = checks.filter(Boolean);
    }

    if (!found.length) {
      return message.channel.send(
        `> 🤝 **${user.username}** ne partage aucun serveur visible (ou cache trop limité).`
      );
    }

    const lines = found.slice(0, 25).map(g => `> • **${g.name}** (\`${g.id}\`) — ${g.memberCount ?? "?"} membres`);

    await message.channel.send(
      `> 🤝 **${found.length} serveur(s) en commun** avec ${user.username}\n${lines.join("\n")}`.slice(0, 1900)
    );
  },
};
