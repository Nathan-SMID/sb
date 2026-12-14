import { durationMs } from "../../utils/SelfKit.js";
import { addReminder, formatDelay } from "../../utils/ReminderStore.js";

const MAX_DELAY = 365 * 24 * 60 * 60 * 1000;

export default {
  name: "remind",
  description: "Programme un rappel persistant (survit aux redémarrages)",
  aliases: ["rappel", "rappellemoi"],
  usage: "remind <durée> <texte>  (ex: remind 1h30 boire de l'eau)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const ms = durationMs(args[0]);
    const text = args.slice(1).join(" ").trim();

    if (!ms || ms <= 0 || !text) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}remind <durée> <texte>\`\n` +
          `> Ex : \`${client.prefix}remind 1h30 boire de l'eau\` (unités : s, m, h, d)`
      );
    }

    const delay = Math.min(ms, MAX_DELAY);
    const dueAt = Date.now() + delay;
    const id = addReminder({
      userId: message.author.id,
      channelId: message.channel.id,
      guildId: message.guild?.id || null,
      text: text.slice(0, 500),
      dueAt,
    });

    await message.channel.send(
      `> ⏰ **Rappel #${id} programmé**\n` +
        `> Dans **${formatDelay(delay)}** — ${new Date(dueAt).toLocaleString()}\n` +
        `> « ${text.slice(0, 200)} »`
    );
  },
};
