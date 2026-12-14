import { cleanId, durationMs, loadAutostats, restartAutostats, saveAutostats } from "../../utils/ServerKit.js";

export default {
  name: "autostat",
  description: "Envoie automatiquement s?u avec les IDs des membres ayant un rôle spécifique",
  usage: "autostat <IDrole> [cooldown]",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const data = loadAutostats();

    if (String(args[0] || "").toLowerCase() === "off") {
      data.entries = data.entries.filter(entry => entry.guildId !== message.guild.id);
      saveAutostats(data);
      restartAutostats(client, cleanId(args[1]));
      return message.channel.send("> ✅ Autostat désactivé sur ce serveur.");
    }

    const roleId = cleanId(args[0]);
    if (!roleId) return message.channel.send("> Usage: `autostat <IDrole> [cooldown]`");
    if (!message.guild.roles.cache.has(roleId)) return message.channel.send("> Rôle introuvable sur ce serveur.");
    const cooldown = Math.max(Math.round((durationMs(args[1]) || 300000) / 1000), 30);
    const entry = { roleId, guildId: message.guild.id, channelId: message.channel.id, cooldown, enabled: true };
    const existing = data.entries.find(item => item.roleId === roleId && item.guildId === message.guild.id);
    if (existing) Object.assign(existing, entry);
    else data.entries.push(entry);
    data.entries = data.entries.slice(0, 50);
    saveAutostats(data);
    restartAutostats(client, roleId);
    return message.channel.send(`> ✅ Autostat activé pour <@&${roleId}> — ${cooldown}s dans <#${message.channel.id}>.`);
  },
};
