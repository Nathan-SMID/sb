import { finishGiveaway } from "./gstart.js";
import { findGiveaway, listGiveaways } from "../../utils/CommunityKit.js";

export default {
  name: "gend",
  description: "Termine immédiatement un giveaway",
  aliases: ["giveawayend", "gstop"],
  usage: "gend [id]",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const gid = message.guild?.id || "dm";

    if (args[0] === "list") {
      const items = listGiveaways(gid, 10);
      if (!items.length) return message.channel.send("> 📭 Aucun giveaway.");
      const lines = items.map((g) => `> \`${g.id}\` ${g.closed ? "🔒" : "🎉"} ${g.prize} — ${g.entries.length} participation(s)`);
      return message.channel.send(`> 🎉 **Giveaways**\n${lines.join("\n")}`);
    }

    let id = args[0];
    if (!id) {
      const open = listGiveaways(gid, 50).find((g) => !g.closed);
      id = open?.id;
    }
    if (!id) return message.channel.send("> ⚠️ Aucun giveaway ouvert. Fournis un identifiant.");

    const item = findGiveaway(gid, id);
    if (!item) return message.channel.send("> ⚠️ Giveaway introuvable.");

    const result = await finishGiveaway(message.channel, gid, id);
    if (!result) return message.channel.send("> ⚠️ Tirage impossible.");
    if (result.already) return message.channel.send("> ℹ️ Giveaway déjà terminé.");

    await message.channel.send(`> ✅ Tirage effectué — **${result.winners.length}** gagnant(s).`);
  },
};
