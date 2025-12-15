const db = require('../utils/db');
const { computeMemberLevel, PERM_LEVELS } = require('../utils/permissionManager');
const { logAction } = require('../utils/logger');
const afkSystem = require('../utils/afkSystem');

const spamMap = new Map();
// Liste de mots interdits (à personnaliser ou déplacer en DB plus tard)
const BAD_WORDS = ['connard', 'fdp', 'tg', 'merde', 'salope']; 

module.exports = {
    name: 'messageCreate',
    async execute(message) {
        // On ignore les messages privés et les bots
        if (!message.guild || message.author.bot) return;

        // --- 1. SYSTÈME AFK (Prioritaire) ---
        
        // A. Si l'auteur du message est noté AFK, on retire son statut
        const isAuthorAfk = afkSystem.getAfk(message.author.id, message.guild.id);
        if (isAuthorAfk) {
            afkSystem.removeAfk(message.author.id, message.guild.id);
            
            // On essaie de retirer le préfixe [AFK] du pseudo
            if (message.member.nickname && message.member.nickname.startsWith('[AFK]')) {
                const newNick = message.member.nickname.replace('[AFK] ', '').replace('[AFK]', '');
                try {
                    await message.member.setNickname(newNick);
                } catch(e) {}
            }

            const msg = await message.reply(`👋 Bon retour **${message.author.username}**, j'ai retiré ton mode absent.`);
            setTimeout(() => msg.delete().catch(() => {}), 5000);
        }

        // B. Si on mentionne quelqu'un qui est AFK
        if (message.mentions.users.size > 0) {
            message.mentions.users.forEach(async (target) => {
                const targetAfk = afkSystem.getAfk(target.id, message.guild.id);
                // On vérifie que la cible est AFK et que ce n'est pas un bot
                if (targetAfk && !target.bot) {
                    const msg = await message.reply(`💤 **${target.username}** est absent depuis <t:${Math.floor(targetAfk.timestamp/1000)}:R>.\n**Raison:** ${targetAfk.reason}`);
                    // Pas de delete automatique ici pour que l'info reste visible
                }
            });
        }

        // --- 2. CONFIG & PERMISSIONS ---
        
        const config = await db.getGuildConfig(message.guild.id);
        const memberLevel = await computeMemberLevel(message.member, config);

        // Les Modérateurs (Niveau 2+) et supérieurs ignorent tous les filtres ci-dessous
        if (memberLevel >= PERM_LEVELS.MODERATOR) return;

        // --- 3. FILTRES DE SÉCURITÉ ---

        // A. ANTI-SWEAR (Insultes)
        if (config.antiswear) {
            const content = message.content.toLowerCase();
            const foundBadWord = BAD_WORDS.some(word => content.includes(word));
            
            if (foundBadWord) {
                await message.delete().catch(() => {});
                const msg = await message.channel.send(`${message.author}, surveille ton langage !`);
                setTimeout(() => msg.delete().catch(() => {}), 5000);
                return; // On arrête là
            }
        }

        // B. INVITE BLOCK (Anti-Pub Discord)
        if (config.inviteblock) {
            const inviteRegex = /(discord\.(gg|io|me|li)|discordapp\.com\/invite|discord\.com\/invite)/i;
            if (inviteRegex.test(message.content)) {
                await message.delete().catch(() => {});
                const msg = await message.channel.send(`${message.author}, les invitations sont interdites.`);
                setTimeout(() => msg.delete().catch(() => {}), 5000);
                
                await logAction(message.guild, 'SECURITY', {
                    title: 'Auto-Mod: Invite Bloquée',
                    description: `Message: ${message.content}`,
                    targetId: message.author.id,
                    executor: 'AutoMod'
                });
                return;
            }
        }

        // C. ANTI-LINK (Tous les liens)
        if (config.antilink) {
            const linkRegex = /(https?:\/\/[^\s]+)/g;
            if (linkRegex.test(message.content)) {
                // Vérification whitelist (si configurée)
                const isWhitelisted = config.whitelistDomains && config.whitelistDomains.some(d => message.content.includes(d));
                
                if (!isWhitelisted) {
                    await message.delete().catch(() => {});
                    const msg = await message.channel.send(`${message.author}, les liens sont interdits ici.`);
                    setTimeout(() => msg.delete().catch(() => {}), 5000);
                    return;
                }
            }
        }

        // D. ANTI-MENTION (Mentions massives)
        if (config.antimentionLimit && config.antimentionLimit > 0) {
            const mentionCount = message.mentions.users.size + message.mentions.roles.size;
            
            if (mentionCount > config.antimentionLimit) {
                await message.delete().catch(() => {});
                const msg = await message.channel.send(`${message.author}, trop de mentions ! (Max: ${config.antimentionLimit})`);
                setTimeout(() => msg.delete().catch(() => {}), 5000);
                
                await logAction(message.guild, 'SECURITY', {
                    title: 'Anti-Mention Trigger',
                    description: `${mentionCount} mentions détectées.`,
                    targetId: message.author.id,
                    executor: 'AutoMod'
                });
                return;
            }
        }

        // E. ANTI-SPAM (Flood)
        if (config.antispam) {
            const now = Date.now();
            const userData = spamMap.get(message.author.id) || [];
            
            // On garde les messages des 5 dernières secondes
            const recentMessages = userData.filter(t => now - t < 5000);
            recentMessages.push(now);
            spamMap.set(message.author.id, recentMessages);

            // Seuil : 5 messages en 5 secondes
            if (recentMessages.length >= 5) {
                await message.delete().catch(() => {});
                
                // Mute temporaire si possible
                if (message.member.moderatable) {
                    await message.member.timeout(10000, 'Auto-Mod: Spam Detecté');
                    const msg = await message.channel.send(`${message.author}, arrête de spammer ! (Mute 10s)`);
                    setTimeout(() => msg.delete().catch(() => {}), 5000);
                    
                    // Reset pour éviter boucle
                    spamMap.delete(message.author.id);

                    await logAction(message.guild, 'SECURITY', {
                        title: 'Auto-Mod: Spam Détecté',
                        description: `Utilisateur mute temporairement (10s).`,
                        targetId: message.author.id,
                        executor: 'AutoMod'
                    });
                }
            }
        }
    }
};