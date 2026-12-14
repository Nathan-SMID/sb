import axios from "axios";

export default {
  name: "define",
  description: "Donne la définition d'un mot (anglais)",
  aliases: ["definition", "dict"],
  usage: "define <mot>",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const word = args[0];
    if (!word) return message.channel.send(`> ❌ Usage : \`${client.prefix}define hello\``);

    try {
      const res = await axios.get(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
        { timeout: 10000 }
      );
      const entry = Array.isArray(res.data) ? res.data[0] : null;
      if (!entry) return message.channel.send("> ❌ Mot introuvable.");

      const phonetic = entry.phonetic || entry.phonetics?.find(p => p.text)?.text || "";
      const meanings = (entry.meanings || []).slice(0, 3).map(m => {
        const def = m.definitions?.[0];
        return `• *${m.partOfSpeech}* — ${def?.definition ?? ""}`;
      });

      await message.channel.send(
        `> 📖 **${entry.word}** ${phonetic}\n\n${meanings.join("\n")}`.slice(0, 1900)
      );
    } catch (error) {
      await message.channel.send(`> ❌ Définition introuvable pour **${word}**.`);
    }
  },
};
