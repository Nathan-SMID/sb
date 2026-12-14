import { durationMs } from "../../utils/SelfKit.js";

export default {
  name: "remindme",
  description: "Créer un pense-bête qui vous sera envoyé par DM",
  usage: "remindme <durée> <message>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const ms = durationMs(args[0]);
    const text = args.slice(1).join(" ").trim();
    if (!ms || ms <= 0 || !text) return message.channel.send("> Usage: `remindme <durée> <message>` (ex: 10m)");
    setTimeout(async () => {
      try {
        const dm = await message.author.createDM().catch(() => null);
        if (dm?.send) await dm.send(`> ⏰ Rappel: ${text}`).catch(() => {});
      } catch (e) {}
    }, Math.min(ms, 7 * 24 * 60 * 60 * 1000));
    return message.channel.send(`> ✅ Rappel dans ${args[0]}.`);
  },
};
