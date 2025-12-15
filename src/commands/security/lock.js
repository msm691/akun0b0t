const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('lock')
        .setDescription('Verrouille le salon courant (Empêche @everyone de parler).')
        .addStringOption(option => option.setName('raison').setDescription('Raison du verrouillage'))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        const reason = interaction.options.getString('raison') || 'Aucune raison';
        const channel = interaction.channel;

        // Vérification des permissions du BOT
        if (!interaction.guild.members.me.permissionsIn(channel).has(PermissionFlagsBits.ManageChannels)) {
            return interaction.reply({ 
                content: '❌ Je n\'ai pas la permission de gérer ce salon. Vérifiez mes rôles.', 
                flags: MessageFlags.Ephemeral 
            });
        }

        try {
            // On modifie la permission pour le rôle @everyone
            await channel.permissionOverwrites.edit(interaction.guild.id, { SendMessages: false });
            
            await interaction.reply({ content: `🔒 **Ce salon a été verrouillé.**\nRaison: ${reason}` });

            await logAction(interaction.guild, 'SECURITY', {
                title: 'Salon Verrouillé',
                description: `Salon: ${channel}\nRaison: ${reason}`,
                targetId: channel.id,
                executor: interaction.user.tag
            });
        } catch (error) {
            console.error(error);
            // Si on a déjà répondu, on edit, sinon on reply
            if (interaction.replied || interaction.deferred) {
                await interaction.editReply({ content: '❌ Erreur technique (Permissions insuffisantes ?).' });
            } else {
                await interaction.reply({ content: '❌ Erreur technique (Permissions insuffisantes ?).', flags: MessageFlags.Ephemeral });
            }
        }
    }
};