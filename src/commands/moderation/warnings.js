const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const warnSystem = require('../../utils/warnSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('warnings')
        .setDescription('Affiche les avertissements d\'un membre.')
        .addUserOption(option => 
            option.setName('membre')
                .setDescription('Le membre (laisser vide pour voir les siens)')),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('membre') || interaction.user;
        const warns = warnSystem.getWarnings(interaction.guildId, targetUser.id);

        if (warns.length === 0) {
            return interaction.reply({ content: `✅ **${targetUser.tag}** n'a aucun avertissement.`, ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setTitle(`Avertissements de ${targetUser.tag}`)
            .setColor('#FFA500')
            .setFooter({ text: `Total: ${warns.length}` });

        // Afficher max 10 derniers warns pour éviter erreurs de limite
        const recentWarns = warns.slice(-10);
        
        recentWarns.forEach(w => {
            embed.addFields({
                name: `ID: ${w.id} | <t:${Math.floor(w.timestamp / 1000)}:d>`,
                value: `**Mod:** <@${w.executor}>\n**Raison:** ${w.reason}`
            });
        });

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};