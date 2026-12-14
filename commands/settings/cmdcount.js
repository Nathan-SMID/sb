export default {
  name: "cmdcount",
  aliases: ["ccount"],
  description: "Nombre de commandes par catégorie",
  usage: "cmdcount",
  category: "settings",
  cooldown: 3,
  async execute(client, message) {
    const counts = new Map();
    for (const command of client.commands.values()) {
      counts.set(command.category, (counts.get(command.category) || 0) + 1);
    }
    const lines = [...counts].map(([category, total]) => `${String(category).padEnd(14)} ${total}`);
    lines.push(`total          ${client.commands.size}`);
    return message.channel.send(`\`\`\`\n${lines.join("\n")}\n\`\`\``);
  },
};
