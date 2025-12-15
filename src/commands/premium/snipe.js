const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const snipes = require('../../utils/snipeMap');

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('snipe')
        .setDescription('Affiche le dernier message supprimé dans ce salon (Premium).'),

    async execute(interaction) {
        const snipe = snipes.get(interaction.channelId);

        if (!snipe) {
            // CORRECTION ICI : Utilisation de flags au lieu de ephemeral: true
            return interaction.reply({ 
                content: '❌ Aucun message supprimé récemment (depuis le dernier redémarrage).', 
                flags: MessageFlags.Ephemeral 
            });
        }

        const embed = new EmbedBuilder()
            .setAuthor({ name: snipe.author.tag, iconURL: snipe.author.displayAvatarURL() })
            .setDescription(snipe.content || '*Image seule*')
            .setFooter({ text: `Supprimé il y a :` })
            .setTimestamp(snipe.timestamp)
            .setColor('#FF0000');

        if (snipe.image) {
            embed.setImage(snipe.image);
        }

        await interaction.reply({ embeds: [embed] });
    }
};