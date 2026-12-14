import { escapeHtml, sendHtml } from "../../utils/ServerKit.js";

function icon(type) {
  if (type === "GUILD_VOICE" || type === 2) return "🔊";
  if (type === "GUILD_CATEGORY" || type === 4) return "📁";
  if (type === "GUILD_ANNOUNCEMENT" || type === 5) return "📢";
  if (type === "GUILD_FORUM" || type === 15) return "🧵";
  return "#";
}

export default {
  name: "structure",
  description: "Génère un HTML de la structure du serveur",
  usage: "structure",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 8,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const channels = [...message.guild.channels.cache.values()];
    const categories = channels
      .filter(channel => channel.type === "GUILD_CATEGORY" || channel.type === 4)
      .sort((a, b) => a.position - b.position);
    const render = channel => {
      const name = escapeHtml(channel.name || "salon");
      const extra = channel.topic ? ` — ${escapeHtml(channel.topic.slice(0, 120))}` : "";
      return `<li>${icon(channel.type)} ${name} <small>\`${channel.id}\`</small>${extra}</li>`;
    };
    const blocks = categories.map(category => {
      const children = channels
        .filter(channel => channel.parentId === category.id && channel.id !== category.id)
        .sort((a, b) => a.position - b.position)
        .map(render)
        .join("");
      return `<h2>${icon(category.type)} ${escapeHtml(category.name)} <small>\`${category.id}\`</small></h2><ul>${children}</ul>`;
    });
    const orphans = channels.filter(channel => !channel.parentId && !(channel.type === "GUILD_CATEGORY" || channel.type === 4));
    if (orphans.length) blocks.push(`<h2>Sans catégorie</h2><ul>${orphans.sort((a, b) => a.position - b.position).map(render).join("")}</ul>`);
    const body = `<h1>${escapeHtml(message.guild.name)} — structure</h1>${blocks.join("")}`;
    await sendHtml(message, `structure-${message.guild.id}`, body);
  },
};
