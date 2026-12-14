function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default {
  name: "shufflelist",
  description: "Mélange une liste d'éléments",
  aliases: ["melange", "mixlist"],
  usage: "shufflelist a, b, c, d",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const raw = args.join(" ");
    const items = raw.split(/[,;]/).map(s => s.trim()).filter(Boolean);

    if (items.length < 2) {
      return message.channel.send(
        `> ❌ Sépare au moins 2 éléments par des virgules : \`${client.prefix}shufflelist a, b, c\``
      );
    }

    await message.channel.send(`> 🔀 **Mélangé** (${items.length})\n> ${shuffle(items).join(" • ")}`.slice(0, 1900));
  },
};
