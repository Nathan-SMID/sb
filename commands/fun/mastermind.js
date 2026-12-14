const COLORS = ["R", "V", "B", "J", "O", "N"];
const NAMES = { R: "🔴", V: "🟢", B: "🔵", J: "🟡", O: "🟠", N: "⚫" };
const LENGTH = 4;
const MAX_TRIES = 8;

const games = new Map();

function newSecret() {
  return Array.from({ length: LENGTH }, () => COLORS[Math.floor(Math.random() * COLORS.length)]);
}

function score(guess, secret) {
  let exact = 0;
  let near = 0;
  const leftSecret = [...secret];
  const leftGuess = [...guess];

  for (let i = 0; i < LENGTH; i++) {
    if (leftGuess[i] === leftSecret[i]) {
      exact++;
      leftSecret[i] = null;
      leftGuess[i] = null;
    }
  }

  for (let i = 0; i < LENGTH; i++) {
    if (leftGuess[i] === null) continue;
    const idx = leftSecret.indexOf(leftGuess[i]);
    if (idx > -1) {
      near++;
      leftSecret[idx] = null;
    }
  }

  return { exact, near };
}

function render(g) {
  const rows = g.tries.map(({ guess, exact, near }) =>
    `${guess.map(c => NAMES[c]).join("")} — ${"●".repeat(exact)}${"○".repeat(near)}${exact + near === 0 ? "✕" : ""}`
  );

  return (
    `> 🎯 **Mastermind** — ${g.tries.length}/${MAX_TRIES} essais\n` +
    (rows.length ? rows.join("\n") + "\n\n" : "") +
    `> Couleurs : ${COLORS.map(c => `${NAMES[c]} \`${c}\``).join(" ")}\n` +
    `> Joue \`mastermind RVBJ\` (4 lettres). ● bien placé, ○ mal placé.`
  );
}

export default {
  name: "mastermind",
  description: "Mastermind 4 couleurs, 8 essais",
  aliases: ["mmind", "taureaux"],
  usage: "mastermind [4 lettres RVBJON | new | stop]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const key = message.channel.id;
    const a0 = (args[0] || "").toLowerCase();
    let g = games.get(key);

    if (!g || a0 === "new" || a0 === "start" || a0 === "restart") {
      g = { secret: newSecret(), tries: [] };
      games.set(key, g);
      return message.channel.send(render(g));
    }

    if (a0 === "stop") {
      games.delete(key);
      return message.channel.send(`> 🛑 Abandon. La combinaison était ${g.secret.map(c => NAMES[c]).join("")}.`);
    }

    const guess = [...a0.toUpperCase()];
    if (guess.length !== LENGTH || guess.some(c => !COLORS.includes(c))) {
      return message.channel.send(
        `> ❌ Il faut ${LENGTH} lettres parmi ${COLORS.join(", ")}. Ex : \`mastermind RVBJ\`.`
      );
    }

    const { exact, near } = score(guess, g.secret);
    g.tries.push({ guess, exact, near });

    if (exact === LENGTH) {
      games.delete(key);
      return message.channel.send(`> 🏆 **Trouvé en ${g.tries.length} essai(s) !**\n${render(g)}`);
    }

    if (g.tries.length >= MAX_TRIES) {
      games.delete(key);
      return message.channel.send(
        `> 💀 **Perdu !** La combinaison était ${g.secret.map(c => NAMES[c]).join("")}.\n${render(g)}`
      );
    }

    await message.channel.send(render(g));
  },
};
