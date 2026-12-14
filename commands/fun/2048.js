const SIZE = 4;

const games = new Map();

function newBoard() {
  return { cells: Array(SIZE * SIZE).fill(0), score: 0, over: false, won: false };
}

function spawn(g) {
  const free = g.cells.map((v, i) => (v === 0 ? i : -1)).filter(i => i >= 0);
  if (!free.length) return;
  const idx = free[Math.floor(Math.random() * free.length)];
  g.cells[idx] = Math.random() < 0.9 ? 2 : 4;
}

function line(g, indexes) {
  const values = indexes.map(i => g.cells[i]).filter(v => v !== 0);
  const merged = [];

  for (let i = 0; i < values.length; i++) {
    if (values[i] === values[i + 1]) {
      merged.push(values[i] * 2);
      g.score += values[i] * 2;
      if (values[i] * 2 >= 2048) g.won = true;
      i++;
    } else {
      merged.push(values[i]);
    }
  }

  while (merged.length < SIZE) merged.push(0);
  let changed = false;
  indexes.forEach((cellIdx, k) => {
    if (g.cells[cellIdx] !== merged[k]) changed = true;
    g.cells[cellIdx] = merged[k];
  });
  return changed;
}

function move(g, dir) {
  let changed = false;

  for (let i = 0; i < SIZE; i++) {
    let idx;
    if (dir === "left") idx = [0, 1, 2, 3].map(k => i * SIZE + k);
    else if (dir === "right") idx = [0, 1, 2, 3].map(k => i * SIZE + (SIZE - 1 - k));
    else if (dir === "up") idx = [0, 1, 2, 3].map(k => k * SIZE + i);
    else idx = [0, 1, 2, 3].map(k => (SIZE - 1 - k) * SIZE + i);

    if (line(g, idx)) changed = true;
  }

  if (changed) {
    spawn(g);
    if (!canMove(g)) g.over = true;
  }
  return changed;
}

function canMove(g) {
  if (g.cells.includes(0)) return true;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = g.cells[r * SIZE + c];
      if (c + 1 < SIZE && g.cells[r * SIZE + c + 1] === v) return true;
      if (r + 1 < SIZE && g.cells[(r + 1) * SIZE + c] === v) return true;
    }
  }
  return false;
}

function render(g) {
  const rows = [];
  for (let r = 0; r < SIZE; r++) {
    const row = [];
    for (let c = 0; c < SIZE; c++) {
      const v = g.cells[r * SIZE + c];
      row.push(v === 0 ? "    ·" : String(v).padStart(5));
    }
    rows.push(row.join(" "));
  }

  return (
    `> 🎮 **2048** — score **${g.score}**${g.won ? " — 🏆 2048 atteint" : ""}\n` +
    "```\n" + rows.join("\n") + "\n```\n" +
    `> \`2048 <haut|bas|gauche|droite>\` • \`2048 new\` • \`2048 stop\``
  );
}

export default {
  name: "2048",
  description: "Jeu 2048 textuel",
  aliases: ["two048", "jeu2048"],
  usage: "2048 [haut|bas|gauche|droite|new|stop]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const key = message.channel.id;
    const arg = (args[0] || "").toLowerCase();
    let g = games.get(key);

    if (!g || arg === "new" || arg === "start" || arg === "restart") {
      g = newBoard();
      spawn(g);
      spawn(g);
      games.set(key, g);
      return message.channel.send(render(g));
    }

    if (arg === "stop") {
      games.delete(key);
      return message.channel.send(`> 🛑 Partie arrêtée — score **${g.score}**.`);
    }

    const dirs = {
      haut: "up", up: "up", h: "up",
      bas: "down", down: "down", b: "down",
      gauche: "left", left: "left", g: "left",
      droite: "right", right: "right", d: "right",
    };

    const dir = dirs[arg];
    if (!dir) {
      return message.channel.send(
        `> ❌ Mouvement inconnu. Essaye \`${client.prefix}2048 gauche\` ou \`${client.prefix}2048 new\`.`
      );
    }

    if (g.over) {
      games.delete(key);
      return message.channel.send(`> 💀 Partie terminée (score **${g.score}**). \`${client.prefix}2048 new\` pour relancer.`);
    }

    if (!move(g, dir)) {
      return message.channel.send(`> ⚠️ Mouvement impossible vers **${arg}**.\n${render(g)}`);
    }

    if (g.over) games.delete(key);
    await message.channel.send(render(g));
  },
};
