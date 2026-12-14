export default {
  name: "helpspotify",
  description: "Aide des commandes Spotify RPC",
  usage: "helpspotify",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const text = [
      "> **Aide Spotify RPC**",
      "> `createspotify <nom> <titre> <artiste> <album> [freeze <temps> [<duree>]] <image_url>`",
      "> `spotifyrpc <create|list|delete|set> [...]`",
      "> `setspotify <nom|off>` — activer ou couper",
      "> `listspotify` — lister les presets",
      "> `removespotify <nom|all>` — supprimer",
      "> `configspotify <champ> <valeur>` — modifier le preset actif",
      "> `resetspotify` — preset Spotify par défaut",
      "> `disablerpc` — couper RPC et Spotify",
    ].join("\n");
    return message.channel.send(text);
  },
};
