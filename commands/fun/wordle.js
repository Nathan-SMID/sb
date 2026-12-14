const WORDS = [
  "arbre", "avion", "autre", "balle", "banjo", "barbe", "beton", "bible", "blanc", "bombe",
  "boule", "bravo", "bruit", "cable", "cadre", "calme", "canal", "carte", "cause", "chaos",
  "chien", "chose", "coeur", "conte", "corps", "crabe", "cuire", "cycle", "danse", "debat",
  "decor", "delta", "dinde", "donne", "drame", "ecole", "ecran", "ecrit", "encre", "enfer",
  "envie", "etage", "etang", "etape", "etude", "event", "exact", "farce", "faute", "femme",
  "ferme", "fiere", "figue", "filme", "fleur", "flute", "force", "forme", "foule", "frais",
  "frere", "froid", "fruit", "fusee", "gagne", "garde", "genre", "glace", "globe", "grace",
  "grain", "grand", "guide", "herbe", "heure", "hiver", "homme", "hotel", "huile", "image",
  "jambe", "jeune", "jolie", "jouer", "juste", "large", "lecon", "liane", "libre", "ligne",
  "livre", "loger", "lourd", "loyer", "lundi", "magie", "maman", "mange", "marin", "masse",
  "matin", "merci", "mille", "monde", "monte", "musee", "neige", "nerfs", "nuage", "objet",
  "odeur", "offre", "olive", "ombre", "orage", "ordre", "parle", "patin", "pause", "peine",
  "pelle", "perdu", "perle", "photo", "piece", "pince", "piste", "place", "plage", "plein",
  "pluie", "plume", "poche", "poids", "poing", "point", "poire", "pomme", "porte", "poste",
  "pouce", "poule", "prend", "prime", "prise", "prune", "puits", "queue", "radio", "ratio",
  "rayon", "reine", "repas", "revue", "riche", "robot", "roche", "roman", "rouge", "route",
  "ruban", "ruine", "sable", "salon", "sante", "sapin", "sauce", "scene", "serie", "serre",
  "seuls", "signe", "singe", "sirop", "socle", "soeur", "somme", "sourd", "sport", "stock",
  "stylo", "sucre", "sueur", "suite", "sujet", "suivi", "super", "table", "tache", "tante",
  "tapis", "tarif", "tasse", "temps", "tenir", "terme", "terre", "texte", "tigre", "tirer",
  "titre", "toile", "tombe", "total", "trace", "train", "trait", "tuile", "tuyau", "unite",
  "usage", "usine", "utile", "vague", "vaste", "veine", "verre", "veste", "veuve", "video",
  "vieux", "ville", "vingt", "vitre", "vivre", "voile", "voler", "votre", "wagon",
];

const games = new Map();

function feedback(guess, secret) {
  const out = Array(5).fill("⬛");
  const left = secret.split("");

  for (let i = 0; i < 5; i++) {
    if (guess[i] === secret[i]) {
      out[i] = "🟩";
      left[i] = null;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (out[i] === "🟩") continue;
    const idx = left.indexOf(guess[i]);
    if (idx > -1) {
      out[i] = "🟨";
      left[idx] = null;
    }
  }
  return out.join("");
}

function render(g) {
  const rows = g.tries.map(([word, marks]) => `${marks}  **${word.toUpperCase()}**`);
  return (
    `> 🟩 **Wordle** — ${g.tries.length}/6 essais\n\n` +
    (rows.length ? rows.join("\n") + "\n\n" : "") +
    `> Devine avec \`wordle <mot>\` (5 lettres). \`wordle stop\` pour arrêter.`
  );
}

export default {
  name: "wordle",
  description: "Mot à deviner en 6 essais (5 lettres)",
  aliases: ["motdumois", "devinelemot"],
  usage: "wordle [mot|stop]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const key = message.channel.id;
    const arg = (args[0] || "").toLowerCase();
    let g = games.get(key);

    if (!g || arg === "new" || arg === "restart" || arg === "start") {
      g = { word: WORDS[Math.floor(Math.random() * WORDS.length)], tries: [] };
      games.set(key, g);
      return message.channel.send(
        `> 🟩 **Wordle** — 6 essais pour trouver le mot de 5 lettres.\n> Devine avec \`${client.prefix}wordle <mot>\`.`
      );
    }

    if (arg === "stop") {
      games.delete(key);
      return message.channel.send(`> 🛑 Partie arrêtée. Le mot était **${g.word.toUpperCase()}**.`);
    }

    if (!/^[a-z]{5}$/.test(arg)) {
      return message.channel.send("> ❌ Il faut un mot de 5 lettres (sans accent ni espace).");
    }

    const marks = feedback(arg, g.word);
    g.tries.push([arg, marks]);

    if (arg === g.word) {
      games.delete(key);
      return message.channel.send(
        `> 🎉 **Trouvé en ${g.tries.length} essai(s) !**\n\n${g.tries.map(([w, m]) => `${m}  **${w.toUpperCase()}**`).join("\n")}`
      );
    }

    if (g.tries.length >= 6) {
      games.delete(key);
      return message.channel.send(
        `> 💀 **Perdu !** Le mot était **${g.word.toUpperCase()}**.\n\n${g.tries.map(([w, m]) => `${m}  **${w.toUpperCase()}**`).join("\n")}`
      );
    }

    await message.channel.send(render(g));
  },
};
