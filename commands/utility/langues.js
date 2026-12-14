const LANGS = [
  ["fr", "Français"], ["en", "English"], ["es", "Español"], ["de", "Deutsch"],
  ["it", "Italiano"], ["pt", "Português"], ["nl", "Nederlands"], ["ja", "日本語"],
  ["ko", "한국어"], ["zh-CN", "Chinois (simplifié)"], ["ru", "Русский"], ["ar", "العربية"],
];

export default {
  name: "langues",
  description: "Affiche toutes les langues disponibles pour la traduction.",
  usage: "langues",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const lines = LANGS.map(([code, name]) => `> \`${code}\` — ${name}`);
    return message.channel.send(`> **Langues**\n${lines.join("\n")}`.slice(0, 1900));
  },
};
