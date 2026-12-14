import { robApi, short } from "../../utils/RobKit.js";

const PER_PAGE = 25;
const MAX_PAGE = 40;

function parsePage(value) {
  const page = parseInt(value, 10);
  if (!Number.isFinite(page) || page < 1) return 1;
  return Math.min(page, MAX_PAGE);
}

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return Object.values(value);
  return [];
}

function normalizeGuild(raw) {
  const guild = raw?.guild || raw?.server || raw?.community || raw;
  const id = guild?.id || guild?.guild_id;
  if (!id) return null;
  const members = guild.approximate_member_count ?? guild.member_count ?? guild.approximate_members ?? null;
  return {
    id,
    name: guild.name || "Serveur sans nom",
    description: short(guild.description || "", 180),
    members: members == null ? null : Number(members),
    vanity: guild.vanity_url_code || "",
  };
}

function extractGuilds(data) {
  const candidates = [data?.guilds, data?.results, data?.servers, data?.communities, data];
  for (const candidate of candidates) {
    const list = asArray(candidate);
    if (!list.length) continue;
    const guilds = list.map(normalizeGuild).filter(Boolean);
    if (guilds.length) return guilds;
  }
  return [];
}

async function fetchDiscovery(client, query, page) {
  const offset = (page - 1) * PER_PAGE;
  const encoded = encodeURIComponent(query);
  const attempts = [
    { method: "GET", route: `/discovery/search?query=${encoded}&offset=${offset}&limit=${PER_PAGE}` },
    { method: "GET", route: `/discovery?query=${encoded}&offset=${offset}&limit=${PER_PAGE}` },
    { method: "POST", route: "/guilds/search", body: { query, offset, limit: PER_PAGE } },
  ];

  let lastStatus = 0;
  for (const attempt of attempts) {
    try {
      const response = await robApi(client, attempt.method, attempt.route, attempt.body);
      lastStatus = response.status;
      if (response.status >= 200 && response.status < 300) return extractGuilds(response.data);
    } catch (e) {
      lastStatus = lastStatus || e.message;
    }
  }
  throw new Error(`HTTP ${lastStatus}`);
}

function formatResults(guilds, query, page) {
  const heading = `> **Résultats pour "${short(query, 80)}" — page ${page}**`;
  if (!guilds.length) return `${heading}\n> Aucun serveur trouvé.`;

  const lines = guilds.slice(0, PER_PAGE).map((guild, index) => {
    const members = Number.isFinite(guild.members) ? ` • ${guild.members.toLocaleString("fr-FR")} membres` : "";
    const link = guild.vanity ? `https://discord.gg/${guild.vanity}` : `ID: \`${guild.id}\``;
    const description = guild.description ? `\n>   ${guild.description}` : "";
    return `> **${index + 1}. ${short(guild.name, 80)}**${members}\n>   ${link}${description}`;
  });

  lines.push("> ", `> \`.search server ${short(query, 80)} ${page + 1}\` pour la page suivante.`);
  return [heading, ...lines].join("\n");
}

export default {
  name: "search",
  description: "Chercher des serveurs via la découverte Discord",
  usage: "server <terme> [page]",
  category: "search",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const usage = "> Usage: `.search server <terme> [page]` — ex: `.search server pfp`";
    if (String(args[0] || "").toLowerCase() !== "server") return message.channel.send(usage);

    const rest = args.slice(1);
    let page = 1;
    if (rest.length >= 2 && /^\d+$/.test(rest[rest.length - 1])) page = parsePage(rest.pop());
    const query = rest.join(" ").trim();
    if (!query) return message.channel.send(usage);

    try {
      const guilds = await fetchDiscovery(client, query, page);
      return message.channel.send(formatResults(guilds, query, page));
    } catch (e) {
      return message.channel.send(`> ❌ Recherche impossible: ${short(e.message, 200)}`);
    }
  },
};
