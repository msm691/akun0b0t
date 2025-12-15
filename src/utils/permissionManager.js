const { PERM_LEVELS, DEFAULT_COMMAND_LEVELS } = require('./constants');
const db = require('./db');
const premiumSystem = require('./premium');
require('dotenv').config();

async function computeMemberLevel(member, guildConfig) {
    // 1. Bot Owner (Supporte désormais plusieurs IDs séparés par des virgules)
    if (process.env.BOT_OWNER_ID.split(',').includes(member.id)) return PERM_LEVELS.BOT_OWNER;
    
    // 2. Guild Owner
    if (member.guild.ownerId === member.id) return PERM_LEVELS.GUILD_OWNER;

    // 3. User Overrides
    if (guildConfig.userOverrides && guildConfig.userOverrides[member.id]) {
        return guildConfig.userOverrides[member.id];
    }

    let level = PERM_LEVELS.EVERYONE;

    // 4. Rôles Admin / Mod
    if (guildConfig.adminRoles && member.roles.cache.hasAny(...guildConfig.adminRoles)) {
        level = Math.max(level, PERM_LEVELS.ADMIN);
    } else if (guildConfig.modRoles && member.roles.cache.hasAny(...guildConfig.modRoles)) {
        level = Math.max(level, PERM_LEVELS.MODERATOR);
    }

    return level;
}

async function canExecute(interaction, commandName) {
    if (!interaction.inGuild()) return { allowed: false, reason: "Commandes serveur uniquement." };

    const guildConfig = await db.getGuildConfig(interaction.guildId);
    const userLevel = await computeMemberLevel(interaction.member, guildConfig);
    const commandObj = interaction.client.commands.get(commandName);

    // --- LOGIQUE PREMIUM STRICTE ---
    if (commandObj && commandObj.premiumOnly) {
        const isUserPremium = premiumSystem.isPremium(interaction.user.id);
        const isBotOwner = process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id);

        if (!isUserPremium && !isBotOwner) {
            return { 
                allowed: false, 
                reason: "💎 Cette commande est strictement réservée aux membres Premium." 
            };
        }
    }

    // Vérification classique
    let requiredLevel = DEFAULT_COMMAND_LEVELS[commandName] || 0;
    if (guildConfig.commandLevels && guildConfig.commandLevels[commandName] !== undefined) {
        requiredLevel = guildConfig.commandLevels[commandName];
    }

    if (guildConfig.blockedChannels && guildConfig.blockedChannels.includes(interaction.channelId) && userLevel < PERM_LEVELS.GUILD_OWNER) {
        return { allowed: false, reason: "Commandes désactivées dans ce salon." };
    }

    if (userLevel >= requiredLevel) {
        return { allowed: true, level: userLevel };
    } else {
        return { 
            allowed: false, 
            reason: `Niveau requis : ${requiredLevel} (Ton niveau : ${userLevel})` 
        };
    }
}

module.exports = { computeMemberLevel, canExecute, PERM_LEVELS };