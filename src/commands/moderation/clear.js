const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Supprime un nombre de messages.')
        .addIntegerOption(option => 
            option.setName('nombre').setDescription('Nombre de messages (1-100)').setRequired(true).setMinValue(1).setMaxValue(100))
        .addUserOption(option => 
            option.setName('membre').setDescription('Filtrer par membre (optionnel)'))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const amount = interaction.options.getInteger('nombre');
        const targetMember = interaction.options.getUser('membre');
        const channel = interaction.channel;

        try {
            const messages = await channel.messages.fetch({ limit: amount });
            let messagesToDelete = messages;

            if (targetMember) {
                messagesToDelete = messages.filter(m => m.author.id === targetMember.id);
            }

            // Filtrer les messages de plus de 14 jours
            const now = Date.now();
            const validMessages = messagesToDelete.filter(m => (now - m.createdTimestamp) < 1209600000);

            if (validMessages.size === 0) {
                return interaction.reply({ content: 'Aucun message récent (< 14 jours) trouvé à supprimer.', ephemeral: true });
            }

            await channel.bulkDelete(validMessages, true);
            
            await interaction.reply({ content: `🧹 ${validMessages.size} messages supprimés.`, ephemeral: true });
            setTimeout(() => interaction.deleteReply().catch(() => {}), 3000);

        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Erreur lors de la suppression des messages.', ephemeral: true });
        }
    }
};