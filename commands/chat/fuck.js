const ART = [
  "  ╔═╗╔═╗╦  ╔═╗╔╦╗  ╔╗ ╔═╗ ╦ ╔╦╗╔═╗",
  "  ║ ║║ ║║  ║╣  ║║  ╠╩╗║╣  ║  ║║║║╣ ",
  "  ╚═╝╚═╝╩═╝╚═╝═╩╝  ╚═╝╚═╝╩═╝═╩╝╚═╝",
];

export default {
  name: "fuck",
  description: "ASCII art",
  usage: "fuck <@utilisateur|id>",
  category: "chat",
  cooldown: 5,
  async execute(client, message, args) {
    const mention = message.mentions.users.first();
    const id = mention?.id || args[0]?.replace(/[<@!>]/g, "");
    let name = mention?.username || "toi";
    if (id && !mention) { try { name = (await client.users.fetch(id)).username; } catch (e) {} }
    const lines = ART.concat("", `> ${name}, t'es une patate. 🥔`);
    return message.channel.send("```\n" + lines.join("\n") + "\n```");
  },
};
