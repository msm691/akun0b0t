const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const inviteDb = require('../../utils/inviteDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear-invites')
        .setDescription('Réinitialise les invitations d\'un membre (Admin Only).')
        .addUserOption(opt => opt.setName('membre').setDescription('Le membre cible').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const target = interaction.options.getUser('membre');

        inviteDb.clearInvites(interaction.guildId, target.id);

        await interaction.reply({ 
            content: `🗑️ Les invitations de **${target.tag}** ont été remises à zéro.`,
            flags: MessageFlags.Ephemeral
        });
    }
};