export default {
  name: "pinlist",
  description: "Liste les messages épinglés du salon",
  aliases: ["listpins", "pinnedlist"],
  usage: "pinlist",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    try {
      const pins = await message.channel.messages.fetchPinned();
      if (!pins.size) return message.channel.send("> 📌 Aucun message épinglé.");

      const list = [...pins.values()].slice(0, 20);
      const lines = list.map((m, i) => {
        const text = (m.content || "*embed / média*").replace(/\s+/g, " ").slice(0, 80);
        return `> **${i + 1}.** ${m.author?.username || "?"} — ${text} (\`${m.id}\`)`;
      });

      await message.channel.send(
        `> 📌 **${pins.size} message(s) épinglé(s)** dans <#${message.channel.id}>\n${lines.join("\n")}`.slice(0, 1900)
      );
    } catch (err) {
      await message.channel.send(`> ❌ Lecture impossible (${err.message}).`);
    }
  },
};
