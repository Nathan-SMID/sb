export default {
  name: "helprpc",
  description: "Aide des commandes RPC",
  usage: "helprpc",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const text = [
      "> **Aide RPC**",
      "> `createrpc <nom> <titre> <type> [details] [state] [platform] [image] [small_image] [large_text] [small_text] [button1] [url1] [button2] [url2] [timer:1h] [party:2/5:id]`",
      "> `setrpc <nom>` — activer un RPC",
      "> `listrpc` — lister les RPC",
      "> `removerpc <nom|all>` — supprimer",
      "> `configrpc <champ> <valeur>` — modifier le RPC actif",
      "> `resetrpc [normal|whitelist|danger|owner|helper|créateur] [platform]`",
      "> `hybridrpc <nom|off>` — S3LFAZUR + RPC",
      "> `hybridpreset <preset|off|list>` — S3LFAZUR + preset",
      "> `multirpc <create|set|list|order|move|delete|off>`",
      "> `rotaterpc <list|set|create|off>`",
      "> `rotatelistrpc`, `rotateremoverpc [preset]`, `rpc4`",
      "> `disablerpc` — tout couper",
    ].join("\n");
    return message.channel.send(text);
  },
};
