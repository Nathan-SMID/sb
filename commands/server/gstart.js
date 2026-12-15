import { durationMs } from "../../utils/SelfKit.js";
import { createGiveaway, findGiveaway, listGiveaways, enterGiveaway, endGiveaway } from "../../utils/CommunityKit.js";

export async function finishGiveaway(channel, gid, id, options = {}) {
  const current = findGiveaway(gid, id);
  if (!current) return null;

  if (!current.closed) {
    try {
      const target = await channel.messages.fetch(current.messageId).catch(() => null);
      const reaction = target?.reactions?.cache?.find?.((r) => r.emoji?.name === "🎉") || target?.reactions?.cache?.first?.();
      const users = reaction?.users?.fetch ? await reaction.users.fetch().catch(() => null) : null;
      if (users?.values) {
        for (const user of users.values()) {
          if (user.bot || user.id === current.authorId) continue;
          enterGiveaway(gid, id, user.id);
        }
      }
    } catch {
      // réactions indisponibles
    }
  }

  const result = endGiveaway(gid, id);
  if (!result) return null;
  if (result.already && options.silent) return result;

  const line = result.winners.length
    ? result.winners.map((w) => `<@${w}>`).join(" ")
    : "aucun participant";
  await channel.send(
    `> 🎉 **Giveaway terminé** — ${result.item.prize}\n> Gagnant(s) : ${line}`
  ).catch(() => null);
  await targetEdit(channel, result.item.messageId, `> 🎉 **Giveaway terminé** — ${result.item.prize}\n> Gagnant(s) : ${line}`);
  return result;
}

async function targetEdit(channel, messageId, text) {
  const target = await channel.messages.fetch(messageId).catch(() => null);
  if (target?.edit) await target.edit(text).catch(() => null);
}

export default {
  name: "gstart",
  description: "Lance un giveaway avec tirage automatique",
  aliases: ["giveawaystart", "gcreate"],
  usage: "gstart <durée> <nombre de gagnants> <prix>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 6,

  async execute(client, message, args) {
    const duration = durationMs(args[0]);
    const winners = Math.min(Math.max(parseInt(args[1], 10) || 1, 1), 20);
    const prize = args.slice(2).join(" ").trim().slice(0, 300);

    if (!duration || !prize) {
      return message.channel.send(`> ℹ️ \`${client.prefix}gstart 5m 1 Nitro\`. Durées : 30s, 5m, 2h, 1d.`);
    }

    const endsAt = Date.now() + duration;
    const sent = await message.channel.send(
      `> 🎉 **Giveaway** — ${prize}\n> ${winners} gagnant(s) • fin <t:${Math.floor(endsAt / 1000)}:R>\n> Réagis avec 🎉 pour participer.`
    );
    try { await sent.react("🎉"); } catch { /* emoji indisponible */ }

    const gid = message.guild?.id || "dm";
    const item = createGiveaway(gid, {
      prize,
      winnersCount: winners,
      channelId: message.channel.id,
      messageId: sent.id,
      authorId: message.author.id,
      endsAt,
    });

    const timer = setTimeout(() => {
      finishGiveaway(message.channel, gid, item.id).catch(() => null);
    }, Math.min(duration, 2_147_483_647));
    timer.unref?.();

    await message.channel.send(`> ✅ Giveaway \`${item.id}\` lancé.`);
  },
};

export { listGiveaways };
