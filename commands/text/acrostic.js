const BANK = {
  a: ["aujourd'hui", " encore", "ainsi", "avant tout", "à jamais"],
  b: ["bientôt", "brillant", "brisé", "belle aube", "bas"],
  c: ["comme un souffle", "calme", "caché", "clair", "coule"],
  d: ["doucement", "dans l'ombre", "debout", "dérive", "dort"],
  e: ["encore", "étrange", "enfin", "ému", "éclate"],
  f: ["froid", "fragile", "fuit", "faiblit", "finit"],
  g: ["grave", "glisse", "grandit", "gronde", "garde"],
  h: ["hier", "hésite", "hurle", "haut", "habite"],
  i: ["immobile", "ici", "ivre", "invisible", "il"],
  j: ["jamais", "joue", "juste", "jette", "jure"],
  k: ["kaléidoscope", "kérosène", "karma", "kayak"],
  l: ["lentement", "loin", "léger", "luit", "laisse"],
  m: ["maintenant", "muet", "murmure", "monte", "meurt"],
  n: ["nu", "noir", "naît", "nuit", "nulle part"],
  o: ["ouvert", "oublie", "orage", "ombre", "ose"],
  p: ["pâle", "perdu", "pèse", "passe", "pleure"],
  q: ["quand", "quelque part", "quiet", "quête", "quitte"],
  r: ["rien", "rouge", "revient", "rêve", "respire"],
  s: ["silence", "seul", "sombre", "saigne", "sourit"],
  t: ["toujours", "tard", "tombe", "tremble", "tient"],
  u: ["unique", "usé", "une fois", "ultime", "use"],
  v: ["vide", "vrai", "veille", "vibre", "vole"],
  w: ["wagon", "western", "watt", "whisky"],
  x: ["xénon", "xylophone", "x"],
  y: ["yeux", "y croit", "y pense", "yucca"],
  z: ["zéro", "zone", "zèbre", "zinc"],
};

export default {
  name: "acrostic",
  description: "Crée un poème acrostiche à partir d'un mot",
  aliases: ["acrostiche", "poeme"],
  usage: "acrostic <mot>",
  category: "text",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const word = (args[0] || "").toLowerCase().replace(/[^a-zà-ÿ]/g, "");
    if (!word || word.length > 14) {
      return message.channel.send(`> ❌ Donne un mot (2 à 14 lettres) : \`${client.prefix}acrostic lune\``);
    }
    if (word.length < 2) return message.channel.send("> ❌ Mot trop court.");

    const lines = [...word].map(letter => {
      const pool = BANK[letter.replace(/[àâä]/, "a").replace(/[éèêë]/, "e").replace(/[îï]/, "i").replace(/[ôö]/, "o").replace(/[ùûü]/, "u").replace(/ç/, "c")]
        || ["…"];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      return `**${letter.toUpperCase()}** ${pick.trim()}`;
    });

    await message.channel.send(`> ✍️ **Acrostiche : ${word.toUpperCase()}**\n\n${lines.join("\n")}`);
  },
};
