const LETTERS = {
  a: "🇦", b: "🇧", c: "🇨", d: "🇩", e: "🇪", f: "🇫", g: "🇬", h: "🇭",
  i: "🇮", j: "🇯", k: "🇰", l: "🇱", m: "🇲", n: "🇳", o: "🇴", p: "🇵",
  q: "🇶", r: "🇷", s: "🇸", t: "🇹", u: "🇺", v: "🇻", w: "🇼", x: "🇽",
  y: "🇾", z: "🇿", "0": "0️⃣", "1": "1️⃣", "2": "2️⃣", "3": "3️⃣", "4": "4️⃣",
  "5": "5️⃣", "6": "6️⃣", "7": "7️⃣", "8": "8️⃣", "9": "9️⃣", " ": "⬜",
};

export default {
  name: "reactletters",
  description: "Réagit à un message avec des lettres",
  usage: "reactletters <channel_id|dm_id> <message_id> <texte>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["AddReactions"],
  cooldown: 5,

  async execute(client, message, args) {
    const channelId = args[0];
    const msgId = args[1];
    const text = args.slice(2).join(" ").toLowerCase();
    if (!channelId || !msgId || !text) return message.channel.send("> Usage: `reactletters <channel_id> <message_id> <texte>`");
    try {
      const channel = await client.channels.fetch(channelId).catch(() => null);
      if (!channel?.messages?.fetch) return message.channel.send("> Salon introuvable.");
      const msg = await channel.messages.fetch(msgId).catch(() => null);
      if (!msg) return message.channel.send("> Message introuvable.");
      for (const ch of text.slice(0, 20)) {
        const emoji = LETTERS[ch];
        if (emoji) {
          try { await msg.react(emoji); } catch (e) {}
        }
      }
      return message.channel.send("> ✅ Réactions ajoutées.");
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
