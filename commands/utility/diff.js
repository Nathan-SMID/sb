import { codeBlock } from "../../utils/functions.js";

// Plus longue sous-séquence commune sur des lignes.
function lcs(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const out = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push(`  ${a[i]}`);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push(`- ${a[i]}`);
      i++;
    } else {
      out.push(`+ ${b[j]}`);
      j++;
    }
  }
  while (i < n) out.push(`- ${a[i++]}`);
  while (j < m) out.push(`+ ${b[j++]}`);
  return out;
}

export default {
  name: "diff",
  description: "Compare deux textes ligne par ligne",
  aliases: ["textdiff", "compare"],
  usage: "diff <texte A> | <texte B>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    let raw = args.join(" ");

    if (!raw.includes("|") && message.reference?.messageId) {
      const ref = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
      if (ref?.content) raw = ref.content;
    }

    if (!raw.includes("|")) {
      return message.channel.send(
        `> ❌ Sépare les deux textes par \` | \` (et les lignes par \` ;; \`)\n` +
          `> Ex : \`${client.prefix}diff a ;; b | a ;; c\``
      );
    }

    const [left, right] = raw.split(/\s*\|\s*/);
    const toLines = text => text.split(/;;|\r?\n/).map(l => l.trim()).filter(Boolean);
    const a = toLines(left);
    const b = toLines(right);

    if (!a.length && !b.length) return message.channel.send("> ❌ Les deux textes sont vides.");

    const result = lcs(a, b);
    const added = result.filter(l => l.startsWith("+ ")).length;
    const removed = result.filter(l => l.startsWith("- ")).length;
    const same = result.filter(l => l.startsWith("  ")).length;

    const body = result.slice(0, 60).join("\n");
    await message.channel.send(
      `> 🔀 **Différence**\n` +
        `> +${added} ajout(s) • -${removed} retrait(s) • ${same} identique(s)\n` +
        codeBlock(body.slice(0, 1800), "diff")
    );
  },
};
