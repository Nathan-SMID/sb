const SIZE = 6;
const SHIPS = [3, 2, 2];

const games = new Map();

function emptyGrid() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function placeShips() {
  const grid = emptyGrid();

  for (const length of SHIPS) {
    let placed = false;
    let guard = 0;

    while (!placed && guard++ < 500) {
      const horizontal = Math.random() < 0.5;
      const r = Math.floor(Math.random() * (horizontal ? SIZE : SIZE - length + 1));
      const c = Math.floor(Math.random() * (horizontal ? SIZE - length + 1 : SIZE));

      const cells = [];
      for (let k = -1; k <= length; k++) {
        const rr = horizontal ? r : r + k;
        const cc = horizontal ? c + k : c;
        if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) continue;
        cells.push([rr, cc]);
      }

      // Pas de contact, même en diagonale
      let blocked = false;
      for (const [rr, cc] of cells) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = rr + dr;
            const nc = cc + dc;
            if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) continue;
            if (grid[nr][nc] === 1) blocked = true;
          }
        }
      }
      if (blocked) continue;

      for (let k = 0; k < length; k++) {
        const rr = horizontal ? r : r + k;
        const cc = horizontal ? c + k : c;
        grid[rr][cc] = 1;
      }
      placed = true;
    }
  }

  return grid;
}

function newGame() {
  return {
    enemy: placeShips(),
    shots: emptyGrid(), // 0 inconnu, 1 raté, 2 touché
    playerShots: emptyGrid(),
    alive: SHIPS.reduce((a, b) => a + b, 0),
    turns: 0,
  };
}

function render(g) {
  const head = "   " + Array.from({ length: SIZE }, (_, i) => i + 1).join(" ");
  const rows = g.shots.map((row, r) => {
    const cells = row.map(v => (v === 0 ? "·" : v === 1 ? "○" : "✕")).join(" ");
    return `${r + 1}  ${cells}`;
  });

  return (
    `> 🚢 **Bataille navale** — ${g.alive} case(s) de navire restante(s) • ${g.turns} tir(s)\n` +
    "```\n" + [head, ...rows].join("\n") + "\n```\n" +
    `> \`battleship <ligne> <col>\` pour tirer • \`battleship new\` • \`battleship stop\`\n` +
    `> ○ = raté, ✕ = touché.`
  );
}

export default {
  name: "battleship",
  description: "Bataille navale contre le bot",
  aliases: ["bataille", "navale", "touché-coulé"],
  usage: "battleship [ligne col | new | stop]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const key = message.channel.id;
    const a0 = (args[0] || "").toLowerCase();
    let g = games.get(key);

    if (!g || a0 === "new" || a0 === "start" || a0 === "restart") {
      g = newGame();
      games.set(key, g);
      return message.channel.send(render(g));
    }

    if (a0 === "stop") {
      games.delete(key);
      return message.channel.send("> 🛑 Partie arrêtée.");
    }

    const row = parseInt(args[0], 10) - 1;
    const col = parseInt(args[1], 10) - 1;

    if (isNaN(row) || isNaN(col) || row < 0 || row >= SIZE || col < 0 || col >= SIZE) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}battleship <ligne 1-${SIZE}> <colonne 1-${SIZE}>\``
      );
    }

    if (g.shots[row][col] !== 0) {
      return message.channel.send("> ⚠️ Tu as déjà tiré ici.");
    }

    g.turns++;
    const hit = g.enemy[row][col] === 1;
    g.shots[row][col] = hit ? 2 : 1;
    if (hit) g.alive--;

    if (g.alive <= 0) {
      games.delete(key);
      return message.channel.send(`> 🏆 **Coulé !** Tous les navires en ${g.turns} tirs.\n${render(g)}`);
    }

    const message2 = hit ? `> 💥 Touché en (${row + 1}, ${col + 1}) !` : `> 💧 Raté en (${row + 1}, ${col + 1}).`;
    await message.channel.send(`${message2}\n${render(g)}`);
  },
};
