import { readAfkData, writeAfkData } from '../../utils/afkHandler.js';
import { log } from '../../utils/functions.js';
import { loadChat, saveChat } from '../../utils/ChatSettings.js';

export default {
    name: 'afk',
    description: 'Système AFK (start/stop/message/log)',
    aliases: [],
    usage: 'afk <start/stop/message/log> [texte]',
    category: 'general',
    type: 'both',
    permissions: ['SendMessages'],
    cooldown: 5,

    execute: async (client, message, args) => {
        try {
            let aiAfkUsers = new Set();
            try { ({ aiAfkUsers } = await import('../AI/aiafk.js')); } catch (e) {}
            const sub = (args[0] || '').toLowerCase();
            const afkData = readAfkData();

            if (sub === 'stop') {
                if (!afkData[message.author.id]) return message.channel.send('> ❌ Tu n\'es pas AFK.');
                delete afkData[message.author.id];
                writeAfkData(afkData);
                return message.channel.send('> 👋 Welcome back!');
            }
            if (sub === 'message') {
                const txt = args.slice(1).join(' ');
                if (!txt) return message.channel.send('> Usage: `afk message <texte>`');
                if (!afkData[message.author.id]) afkData[message.author.id] = { timestamp: Date.now() };
                afkData[message.author.id].reason = txt;
                writeAfkData(afkData);
                return message.channel.send(`> ✅ Message AFK: ${txt}`);
            }
            if (sub === 'log') {
                const v = args[1];
                if (!['on', 'off'].includes(v)) return message.channel.send('> Usage: `afk log on|off`');
                const c = loadChat();
                c.afk_log = v === 'on';
                saveChat(c);
                return message.channel.send(`> AFK log: **${v}**`);
            }

            const reason = sub === 'start' ? (args.slice(1).join(' ') || 'No reason provided') : (args.join(' ') || 'No reason provided');
            afkData[message.author.id] = { reason, timestamp: Date.now() };
            writeAfkData(afkData);
            if (loadChat().afk_log) log(`${message.author.tag} is now AFK. Reason: ${reason}`, 'info');
            return message.channel.send(`> ✅ You are now AFK. Reason: ${reason}`);
        } catch (error) {
            console.error('[ERROR] Error in afk command:', error);
            message.channel.send('> ❌ **Error:** An error occurred while setting your AFK status.');
        }
    }
};
