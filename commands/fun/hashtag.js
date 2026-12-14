export default {
  name: "hashtag",
  description: "Transformer un message en hashtags",
  usage: "hashtag <message>",
  category: "fun",
  cooldown: 2,
  async execute(client, message, args) {
    const text = args.join(" ");
    if (!text) return message.channel.send("> Usage: `hashtag <message>`");
    const tags = text.split(/\s+/).filter(Boolean).map(w => "#" + w.replace(/[^a-zA-Z0-9À-ÿ]/g, ""));
    return message.channel.send(tags.join(" "));
  },
};
