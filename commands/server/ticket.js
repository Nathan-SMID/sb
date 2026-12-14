import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "ticket",
  description: "Système de tickets simple",
  aliases: ["tickets", "support"],
  usage: "ticket | ticket setup <#catégorie> [@support] | ticket close",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageChannels"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const cfg = getGuildConfig(message.guild.id);
    const sub = (args[0] || "").toLowerCase();

    if (sub === "setup") {
      const category = message.mentions?.channels?.first();
      const support = message.mentions?.roles?.first();
      if (!category) return message.channel.send(`> ❌ Usage : \`${client.prefix}ticket setup #catégorie [@support]\``);
      cfg.tickets = { categoryId: category.id, supportRole: support?.id || null };
      saveServers();
      return message.channel.send(`> ✅ Tickets configurés (catégorie <#${category.id}>${support ? `, support <@&${support.id}>` : ""}).`);
    }

    if (sub === "close") {
      if (!message.channel.name?.startsWith("ticket-")) {
        return message.channel.send("> ❌ Ce salon n'est pas un ticket.");
      }
      try {
        await message.channel.delete();
        return;
      } catch (error) {
        return message.channel.send(`> ❌ Impossible de fermer : ${error.message}`);
      }
    }

    if (!cfg.tickets?.categoryId) {
      return message.channel.send(`> ❌ Tickets non configurés. \`${client.prefix}ticket setup #catégorie\``);
    }

    try {
      const name = `ticket-${(message.author.username || "user").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20)}`;
      const overwrites = [
        { id: message.guild.roles.everyone.id, deny: ["ViewChannel"] },
        { id: message.author.id, allow: ["ViewChannel", "SendMessages", "ReadMessageHistory"] },
        { id: client.user.id, allow: ["ViewChannel", "SendMessages", "ManageChannels"] },
      ];
      if (cfg.tickets.supportRole) overwrites.push({ id: cfg.tickets.supportRole, allow: ["ViewChannel", "SendMessages"] });

      const channel = await message.guild.channels.create(name, {
        type: "GUILD_TEXT",
        parent: cfg.tickets.categoryId,
        permissionOverwrites: overwrites,
      });

      await channel.send(
        `> 🎫 **Ticket ouvert par <@${message.author.id}>**\n` +
          `> Un membre du support arrive. Ferme avec \`${client.prefix}ticket close\`.`
      );
      await message.channel.send(`> ✅ Ticket créé : <#${channel.id}>`);
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de créer le ticket : ${error.message}`);
    }
  },
};
