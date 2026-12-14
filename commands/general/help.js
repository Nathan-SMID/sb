import chalk from 'chalk';
import { log, loadConfig } from '../../utils/functions.js';

const GITHUB = 'https://github.com/Nathan-SMID/sb';
const SUPPORT = 'https://discord.gg/katuya';
const COLOR = 0x5865F2;
const COLOR_CMD = 0x57F287;

function field(name, value, inline = false) {
    const clean = String(value ?? '').trim() || '—';
    return { name, value: clean.length > 1024 ? clean.slice(0, 1021) + '…' : clean, inline };
}

function linksField() {
    return field('Liens', `[GitHub](${GITHUB})  •  [Support](${SUPPORT})`);
}

function embedToText(embed) {
    const lines = [];
    if (embed.title) lines.push(`**${embed.title}**`);
    if (embed.description) lines.push(embed.description);
    for (const f of embed.fields || []) lines.push('', `**${f.name}**`, f.value);
    return lines.join('\n').slice(0, 1900);
}

async function sendHelp(message, embed) {
    try {
        return await message.channel.send({ embeds: [embed] });
    } catch {
        return message.channel.send(embedToText(embed));
    }
}

function groupCategories(entries) {
    const ranges = [
        ['A–F', /^[a-f]/],
        ['G–M', /^[g-m]/],
        ['N–S', /^[n-s]/],
        ['T–Z', /^[t-z]/],
    ];
    return ranges.map(([label, re]) => {
        const value = entries
            .filter(([cat]) => re.test(cat))
            .map(([cat, n]) => `\`${cat}\` — **${n}**`)
            .join('\n');
        return field(label, value || '—');
    }).filter(f => f.value !== '—');
}

function commandFields(names, chunkSize = 28) {
    const maxFields = 24;
    const shown = names.slice(0, chunkSize * maxFields);
    const fields = [];
    for (let i = 0; i < shown.length; i += chunkSize) {
        const value = shown.slice(i, i + chunkSize).map(n => `\`${n}\``).join(' · ');
        fields.push(field(`Commandes ${Math.floor(i / chunkSize) + 1}`, value));
    }
    if (names.length > shown.length) {
        fields.push(field('Suite', `+${names.length - shown.length} commandes supplémentaires.`));
    }
    return fields;
}

export default {
    name: 'help',
    description: 'Display help information for commands',
    aliases: ['commands', 'cmds', 'h'],
    usage: '[command name]',
    category: 'general',
    type: 'both',
    permissions: ['SendMessages'],
    cooldown: 5,

    execute: async (client, message, args) => {
        try {
            const { commands } = client;
            const prefix = client.prefix;
            const cfg = loadConfig();
            const emoji = cfg?.selfbot?.help_emoji || '⚡';

            if (!args.length) {
                const counts = new Map();
                commands.forEach(c => {
                    const cat = c.category || 'general';
                    counts.set(cat, (counts.get(cat) || 0) + 1);
                });
                const sorted = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));

                const embed = {
                    color: COLOR,
                    title: `${emoji}  AZUR SB  ·  Aide`,
                    description: [
                        `Préfixe : \`${prefix}\``,
                        `**${commands.size}** commandes  •  **${sorted.length}** catégories`,
                        '',
                        `\`${prefix}help <catégorie>\` pour la liste`,
                        `\`${prefix}help .<commande>\` pour le détail`,
                    ].join('\n'),
                    fields: [...groupCategories(sorted), linksField()],
                    footer: { text: `Azur SB  •  ${prefix}help` },
                };

                log(`${message.author.tag} used help menu`, 'debug');
                return sendHelp(message, embed);
            }

            const firstArg = args[0].toLowerCase();

            if (firstArg.startsWith(prefix)) {
                const commandName = firstArg.slice(prefix.length);
                const command = commands.get(commandName) ||
                    [...commands.values()].find(cmd => cmd.aliases?.includes(commandName));

                if (!command) {
                    return message.channel.send(`> ❌ Aucune commande nommée \`${commandName}\`.`);
                }

                const usage = `${prefix}${command.name}${command.usage ? ' ' + command.usage : ''}`;
                const fields = [
                    field('Utilisation', `\`${usage}\``),
                    field('Catégorie', `\`${command.category || 'general'}\``, true),
                    field('Délai', `${command.cooldown || 3}s`, true),
                ];
                if (command.aliases?.length) {
                    fields.push(field('Alias', command.aliases.map(a => `\`${a}\``).join(', ')));
                }
                if (command.permissions?.length) {
                    fields.push(field('Permissions', command.permissions.map(p => `\`${p}\``).join(', ')));
                }
                if (command.type) fields.push(field('Type', `\`${command.type}\``, true));
                fields.push(linksField());

                const embed = {
                    color: COLOR_CMD,
                    title: `📌  ${prefix}${command.name}`,
                    description: command.description || '—',
                    fields,
                    footer: { text: `Azur SB  •  ${prefix}help` },
                };

                log(`${message.author.tag} used help for "${commandName}"`, 'debug');
                return sendHelp(message, embed);
            }

            const categoryName = firstArg;
            const found = [...commands.values()].filter(c => (c.category || 'general').toLowerCase() === categoryName);

            if (!found.length) {
                return message.channel.send(`> ❌ Catégorie \`${categoryName}\` introuvable.`);
            }

            const names = [...new Set(found.map(c => c.name))].sort();
            const embed = {
                color: COLOR,
                title: `📂  ${categoryName.toUpperCase()}`,
                description: [
                    `**${found.length}** commandes`,
                    `\`${prefix}help .<commande>\` pour le détail`,
                ].join('\n'),
                fields: [...commandFields(names), linksField()],
                footer: { text: `Azur SB  •  ${prefix}help` },
            };

            log(`${message.author.tag} used help for category "${categoryName}"`, 'debug');
            return sendHelp(message, embed);
        } catch (error) {
            console.error(chalk.red('[ERROR] Error in help command:'), error);
            return message.channel.send('> ❌ Erreur lors de l’affichage de l’aide.');
        }
    }
};
