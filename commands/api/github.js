import axios from "axios";

const HEADERS = { "User-Agent": "AzurSB/1.2", Accept: "application/vnd.github+json" };

export default {
  name: "github",
  description: "Infos sur un utilisateur ou un dépôt GitHub",
  aliases: ["gh", "ghinfo"],
  usage: "github <utilisateur[/dépôt]>",
  category: "api",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const target = String(args[0] || "").trim();
    if (!target) return message.channel.send(`> ❌ Usage : \`${client.prefix}github torvalds\` ou \`${client.prefix}github discordjs/discord.js\``);

    const [user, repo] = target.split("/");

    try {
      if (repo) {
        const { data } = await axios.get(`https://api.github.com/repos/${user}/${repo}`, { timeout: 10000, headers: HEADERS });
        return message.channel.send(
          `> 🐙 **${data.full_name}**\n` +
            `> ${data.description || "Pas de description"}\n` +
            `> ⭐ ${data.stargazers_count} • 🍴 ${data.forks_count} • 🐞 ${data.open_issues_count} • 👀 ${data.watchers_count}\n` +
            `> Langage : ${data.language || "—"} • Licence : ${data.license?.spdx_id || "—"}\n` +
            `> Créé le ${new Date(data.created_at).toLocaleDateString("fr-FR")} • MAJ ${new Date(data.pushed_at).toLocaleDateString("fr-FR")}\n` +
            `> ${data.html_url}`
        );
      }

      const { data } = await axios.get(`https://api.github.com/users/${user}`, { timeout: 10000, headers: HEADERS });
      return message.channel.send(
        `> 🐙 **${data.login}**${data.name ? ` (${data.name})` : ""}\n` +
          `> ${data.bio || "Pas de bio"}\n` +
          `> 📦 ${data.public_repos} dépôt(s) • 👥 ${data.followers} abonnés • ${data.following} abonnements\n` +
          `> 📍 ${data.location || "—"} • 🏢 ${data.company || "—"}\n` +
          `> Compte créé le ${new Date(data.created_at).toLocaleDateString("fr-FR")}\n` +
          `> ${data.html_url}`
      );
    } catch (err) {
      const status = err.response?.status;
      await message.channel.send(
        `> ❌ \`${target}\` introuvable${status ? ` (HTTP ${status})` : ""}.`
      );
    }
  },
};
