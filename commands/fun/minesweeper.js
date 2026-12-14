const SIZE = 8;
const MINES = 10;
const DIGITS = ["", "1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣"];

const games = new Map();

function newGame() {
  const grid = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => ({ mine: false, revealed: false, flag: false, n: 0 }))
  );

  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);
    if (grid[r][c].mine) continue;
    grid[r][c].mine = true;
    placed++;
  }

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c].mine) continue;
      let n = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) continue;
          if (grid[rr][cc].mine) n++;
        }
      }
      grid[r][c].n = n;
    }
  }

  return { grid, over: false, revealed: 0 };
}

function render(g) {
  const head = "▫️" + Array.from({ length: SIZE }, (_, i) => `${i + 1}️⃣`).join("");
  const rows = g.grid.map((row, r) => {
    const line = `${r + 1}️⃣` + row.map(cell => {
      if (cell.flag) return "🚩";
      if (!cell.revealed) return "⬛";
      if (cell.mine) return "💣";
      return cell.n === 0 ? "⬜" : DIGITS[cell.n];
    }).join("");
    return line;
  });

  const safe = SIZE * SIZE - MINES;
  return (
    `> ⛏️ **Démineur** — ${safe} cases sûres, ${MINES} mines\n` +
    `${head}\n${rows.join("\n")}\n` +
    `> \`minesweeper <ligne> <col>\` pour révéler, \`minesweeper f <ligne> <col>\` pour poser un drapeau.`
  );
}

function reveal(g, r, c) {
  const stack = [[r, c]];
  while (stack.length) {
    const [rr, cc] = stack.pop();
    const cell = g.grid[rr][cc];
    if (cell.revealed || cell.flag) continue;
    cell.revealed = true;
    g.revealed++;
    if (cell.n !== 0) continue;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = rr + dr;
        const nc = cc + dc;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) continue;
        if (!g.grid[nr][nc].revealed) stack.push([nr, nc]);
      }
    }
  }
}

export default {
  name: "minesweeper",
  description: "Démineur 8x8",
  aliases: ["demineur", "mines"],
  usage: "minesweeper [ligne col | f ligne col | stop]",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 1,

  async execute(client, message, args) {
    const key = message.channel.id;
    const a0 = (args[0] || "").toLowerCase();
    let g = games.get(key);

    if (!g || a0 === "new" || a0 === "restart" || a0 === "start") {
      g = newGame();
      games.set(key, g);
      return message.channel.send(render(g));
    }

    if (a0 === "stop") {
      games.delete(key);
      return message.channel.send("> 🛑 Partie arrêtée.");
    }

    let flag = false;
    let coords = args;
    if (a0 === "f" || a0 === "flag" || a0 === "drapeau") {
      flag = true;
      coords = args.slice(1);
    }

    const r = parseInt(coords[0], 10) - 1;
    const c = parseInt(coords[1], 10) - 1;
    if (isNaN(r) || isNaN(c) || r < 0 || r >= SIZE || c < 0 || c >= SIZE) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}minesweeper <ligne 1-${SIZE}> <col 1-${SIZE}>\``);
    }

    const cell = g.grid[r][c];
    if (cell.revealed) return message.channel.send("> ⚠️ Case déjà révélée.");

    if (flag) {
      cell.flag = !cell.flag;
      return message.channel.send(render(g));
    }

    if (cell.flag) return message.channel.send("> ⚠️ Enlève le drapeau avant de révéler cette case.");

    if (cell.mine) {
      for (const row of g.grid) for (const x of row) if (x.mine) x.revealed = true;
      games.delete(key);
      return message.channel.send(`> 💥 **Boum !** Tu as sauté sur une mine.\n${render(g)}`);
    }

    reveal(g, r, c);

    if (g.revealed >= SIZE * SIZE - MINES) {
      games.delete(key);
      return message.channel.send(`> 🎉 **Gagné !** Toutes les cases sûres sont révélées.\n${render(g)}`);
    }

    await message.channel.send(render(g));
  },
};
