import axios from "axios";

export default {
  name: "lyrics",
  description: "Trouve les paroles d'une chanson",
  aliases: ["paroles", "textesong"],
  usage: "lyrics <artiste> - <titre>",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const raw = args.join(" ").trim();
    if (!raw) return message.channel.send(`> ❌ Usage : \`${client.prefix}lyrics Coldplay - Yellow\``);

    let artist, title;
    if (raw.includes("-")) {
      [artist, title] = raw.split("-").map(s => s.trim());
    } else {
      const parts = raw.split(" ");
      artist = parts.shift();
      title = parts.join(" ");
    }
    if (!artist || !title) return message.channel.send("> ❌ Format : `artiste - titre`.");

    try {
      const res = await axios.get(
        `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`,
        { timeout: 12000 }
      );
      const lyrics = res.data?.lyrics;
      if (!lyrics) return message.channel.send("> ❌ Paroles introuvables.");

      const header = `> 🎵 **${artist} — ${title}**\n\n`;
      const body = lyrics.trim().slice(0, 1700);
      await message.channel.send(header + body);
    } catch (error) {
      await message.channel.send(`> ❌ Paroles introuvables pour **${artist} - ${title}**.`);
    }
  },
};
