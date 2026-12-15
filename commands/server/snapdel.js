import { STORE, snapList } from "./serversnap.js";
import { loadStore, saveStore } from "../../utils/SelfKit.js";

export default {
  name: "snapdel",
  description: "Supprime une photographie serveur",
  aliases: ["snapdelete", "delsnap"],
  usage: "snapdel <id | index | all>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Commande utilisable uniquement dans un serveur.");
    if (!args[0]) return message.channel.send(`> ℹ️ Usage : \`${client.prefix}snapdel <id | numéro | all>\``);

    const guildId = message.guild.id;
    const snaps = snapList(guildId);
    if (!snaps.length) return message.channel.send("> 📭 Aucune photographie à supprimer.");

    const data = loadStore(STORE, { guilds: {} });
    if (!data.guilds) data.guilds = {};
    if (!data.guilds[guildId]) data.guilds[guildId] = [];

    if (args[0].toLowerCase() === "all") {
      const total = data.guilds[guildId].length;
      data.guilds[guildId] = [];
      saveStore(STORE, data);
      return message.channel.send(`> 🗑️ **${total}** photographie(s) supprimée(s).`);
    }

    const key = args[0].replace(/[<@!>]/g, "");
    const asIndex = parseInt(key, 10);
    const before = data.guilds[guildId].length;

    data.guilds[guildId] = data.guilds[guildId].filter((s, i) => {
      if (s.id === key) return false;
      if (asIndex > 0 && i === asIndex - 1) return false;
      return true;
    });

    if (data.guilds[guildId].length === before) {
      return message.channel.send("> ⚠️ Aucune photographie ne correspond à cette référence.");
    }

    saveStore(STORE, data);
    await message.channel.send(`> 🗑️ Photographie supprimée. Reste : **${data.guilds[guildId].length}**.`);
  },
};
