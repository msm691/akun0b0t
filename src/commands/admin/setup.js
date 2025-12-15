const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require('discord.js');
const db = require('../../utils/db');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('Assistant de configuration automatique du bot.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        // Vérification perm bot
        if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({ 
                content: '❌ J\'ai besoin de la permission **Administrateur** pour faire le setup (Créer des rôles et des salons).', 
                flags: MessageFlags.Ephemeral 
            });
        }

        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const guild = interaction.guild;
        const config = await db.getGuildConfig(guild.id);
        let logText = "";

        try {
            // 1. Création/Vérification Rôle Muted
            let mutedRole = guild.roles.cache.find(r => r.name === 'Muted');
            if (!mutedRole) {
                mutedRole = await guild.roles.create({
                    name: 'Muted',
                    color: 0x818386, // Utilisation d'un Hex Number au lieu d'un string
                    reason: 'Setup Bot: Role Muted'
                });
                logText += "✅ Rôle 'Muted' créé.\n";
            } else {
                logText += "ℹ️ Rôle 'Muted' existant détecté.\n";
            }
            
            // Appliquer permissions Muted aux salons
            // (On le fait en asynchrone pour ne pas bloquer si y'a trop de salons)
            guild.channels.cache.forEach(async (channel) => {
                try {
                    if (channel.type === ChannelType.GuildText) {
                        await channel.permissionOverwrites.edit(mutedRole, { SendMessages: false, AddReactions: false });
                    } else if (channel.type === ChannelType.GuildVoice) {
                        await channel.permissionOverwrites.edit(mutedRole, { Speak: false });
                    }
                } catch(e) {} // On ignore les erreurs sur les channels individuels
            });

            // 2. Création Salon Logs
            let logChannel = guild.channels.cache.find(c => c.name === 'mod-logs');
            if (!logChannel) {
                logChannel = await guild.channels.create({
                    name: 'mod-logs',
                    type: ChannelType.GuildText,
                    permissionOverwrites: [
                        { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] }
                    ]
                });
                logText += "✅ Salon '#mod-logs' créé.\n";
            } else {
                logText += "ℹ️ Salon '#mod-logs' existant détecté.\n";
            }

            // 3. Sauvegarde DB
            await db.updateGuildConfig(guild.id, 'muteRole', mutedRole.id);
            await db.updateGuildConfig(guild.id, 'logChannel', logChannel.id);

            await interaction.editReply(`**Configuration terminée !**\n${logText}\nUtilisez \`/perminfo\` pour voir les permissions.`);
            
            await logAction(guild, 'CONFIG', {
                description: "Setup automatique exécuté.",
                executor: interaction.user.tag
            });

        } catch (error) {
            console.error(error);
            await interaction.editReply("❌ Une erreur est survenue (Manque de permissions ou erreur réseau).");
        }
    }
};