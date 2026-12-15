import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "closeticket",
  description: "Ferme le salon ticket courant",
  aliases: ["tickclose", "closetickets"],
  usage: "closeticket [delete]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageChannels"],
  cooldown: 6,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const channel = message.channel;
    const everyone = message.guild.roles?.everyone;
    const hard = (args[0] || "").toLowerCase() === "delete";

    try {
      if (hard) {
        const name = channel.name;
        await channel.delete("Ticket fermé");
        await message.author.send?.(`> 🔒 Ticket \`${name}\` supprimé.`).catch(() => null);
        return;
      }

      if (everyone && channel.permissionOverwrites?.edit) {
        await channel.permissionOverwrites.edit(everyone, { ViewChannel: false, SendMessages: false });
      }
      await channel.setName?.(`fermé-${channel.name}`.slice(0, 100)).catch(() => null);
      await message.channel.send("> 🔒 Ticket fermé (salon masqué).");
    } catch (err) {
      await message.channel.send(`> ❌ Fermeture impossible (${err.message}).`);
    }
  },
};
