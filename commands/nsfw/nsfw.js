import axios from "axios";
import { log } from "../../utils/functions.js";

// Main NSFW command that shows all available NSFW commands
export default {
  name: "nsfw",
  description: "NSFW commands category",
  aliases: ["notsafeforwork", "18+"],
  usage: "nsfw",
  category: "nsfw",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    try {
      // Get all NSFW commands except this one
      const nsfwCommands = Array.from(client.commands.values()).filter(
        (cmd) => cmd.category === "nsfw" && cmd.name !== "nsfw"
      );

      // Format the commands list
      const commandText = nsfwCommands.map((cmd) => `• ${cmd.name}`).join("\n");

      await message.channel.send(`🔞 **NSFW Commands**\n\n${commandText}`);
    } catch (error) {
      log(`Error showing NSFW commands: ${error.message}`, "error");
      await message.channel.send(
        "Error displaying commands menu. Try again later."
      );
    }
  },
};

// APIs images
const NEKOS_API = "https://api.nekosapi.com/v5/images/random";
const PURRBOT_API = "https://api.purrbot.site/v2/img/nsfw";

const PURRBOT_TYPES = {
  anal: "anal/gif",
  hanal: "anal/gif",
  pgif: "fuck/gif",
  porn: "fuck/gif",
};

const NEKOS_TAGS = {
  boobs: ["Exposed girl breasts", "Large breasts", "Medium Breasts", "Small Breasts"],
  hboobs: ["Exposed girl breasts", "Large breasts"],
  ass: ["Exposed anus"],
  hass: ["Exposed anus"],
  pussy: ["Pussy"],
  anal: ["Anal"],
  hanal: ["Anal"],
  neko: ["Catgirl"],
};

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

async function fetchNekos(tag) {
  const params = { rating: "explicit", without_tags: "Loli" };
  if (tag) params.tags = tag;
  const response = await axios.get(NEKOS_API, { params, timeout: 10000 });
  return response.data?.url || null;
}

async function fetchPurrbot(path) {
  const response = await axios.get(`${PURRBOT_API}/${path}`, { timeout: 10000 });
  return response.data?.error === false ? response.data.link : null;
}

// Helper function to fetch images from the API
export async function getImage(type) {
  const purrPath = PURRBOT_TYPES[type];
  if (purrPath) {
    try {
      const link = await fetchPurrbot(purrPath);
      if (link) return link;
    } catch (error) {
      log(`Error fetching Purrbot image (${type}): ${error.message}`, "error");
    }
  }

  const tags = NEKOS_TAGS[type] || [null];
  for (const tag of shuffle(tags)) {
    try {
      const url = await fetchNekos(tag);
      if (url) return url;
    } catch (error) {
      log(`Error fetching Nekos image (${type}${tag ? `/${tag}` : ""}): ${error.message}`, "error");
    }
  }

  // Dernier recours : image explicite aléatoire
  if (tags.some(Boolean)) {
    try {
      const url = await fetchNekos(null);
      if (url) return url;
    } catch (error) {
      log(`Error fetching fallback image (${type}): ${error.message}`, "error");
    }
  }

  return null;
}
