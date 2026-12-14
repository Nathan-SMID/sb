const SITES = [
  ["GitHub", "https://github.com/{u}"],
  ["Twitter/X", "https://x.com/{u}"],
  ["Instagram", "https://instagram.com/{u}"],
  ["Reddit", "https://reddit.com/user/{u}"],
  ["Twitch", "https://twitch.tv/{u}"],
  ["YouTube", "https://youtube.com/@{u}"],
  ["TikTok", "https://tiktok.com/@{u}"],
  ["Steam", "https://steamcommunity.com/id/{u}"],
  ["LinkedIn", "https://linkedin.com/in/{u}"],
  ["GitLab", "https://gitlab.com/{u}"],
  ["Codeberg", "https://codeberg.org/{u}"],
  ["Pinterest", "https://pinterest.com/{u}"],
  ["DeviantArt", "https://deviantart.com/{u}"],
  ["SoundCloud", "https://soundcloud.com/{u}"],
  ["Spotify", "https://open.spotify.com/user/{u}"],
  ["Roblox", "https://roblox.com/users/{u}/profile"],
  ["Minecraft", "https://namemc.com/profile/{u}"],
  ["Discord", "https://discord.com/users/{u}"],
];

export default {
  name: "username",
  description: "Recherche des profils sur différents réseaux sociaux avec le nom d'utilisateur donné.",
  usage: "username <nom_utilisateur>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const user = args.join(" ").trim().replace(/^@/, "");
    if (!user) return message.channel.send("> Usage: `username <nom_utilisateur>`");
    const safe = encodeURIComponent(user);
    const lines = SITES.map(([label, url]) => `> • **${label}** — ${url.replace("{u}", safe)}`);
    return message.channel.send(`> **Profils pour \`${user}\`**\n${lines.join("\n")}`.slice(0, 1900));
  },
};
