import { log } from "../../utils/functions.js";

const NUMBERS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];

export default {
  name: "poll",
  description: "Crée un sondage avec réactions",
  aliases: ["sondage", "vote"],
  usage: '+poll "Question" "Option 1" "Option 2" ...',
  category: "utility",
  type: "both",
  permissions: ["SendMessages", "AddReactions"],
  cooldown: 3,

  async execute(client, message, args) {
    try {
      if (args.length < 3) {
        return message.channel.send(
          `> ❌ **Usage :** \`${client.prefix}poll "Question" "Option 1" "Option 2"\`\n` +
            `> Il faut une question et au moins 2 options (10 max).`
        );
      }

      const question = args[0];
      const options = args.slice(1, 11);

      const text = [
        `📊 **Sondage :** ${question}`,
        "",
        ...options.map((opt, i) => `${NUMBERS[i]} ${opt}`),
        "",
        `> Vote avec les réactions ci-dessous.`,
      ].join("\n");

      const poll = await message.channel.send(text);

      for (let i = 0; i < options.length; i++) {
        await poll.react(NUMBERS[i]).catch(() => {});
      }

      log(`${message.author.tag} created a poll with ${options.length} options`, "debug");
    } catch (error) {
      log(`Error in poll command: ${error.message}`, "error");
      await message.channel.send("> ❌ Impossible de créer le sondage.");
    }
  },
};
