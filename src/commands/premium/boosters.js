const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('boosters')
        .setDescription('Liste les membres qui boostent le serveur (Premium).'),

    async execute(interaction) {
        await interaction.deferReply();
        
        let members;
        let isCache = false;

        try {
            members = await interaction.guild.members.fetch();
        } catch (error) {
            console.warn("Rate limit hit, using cache.");
            members = interaction.guild.members.cache;
            isCache = true;
        }

        const boosters = members.filter(m => m.premiumSinceTimestamp !== null);

        if (boosters.size === 0) {
            return interaction.editReply('Aucun booster sur ce serveur 😢.');
        }

        const embed = new EmbedBuilder()
            .setTitle(`🚀 Server Boosters (${boosters.size})`)
            .setColor('#F47FFF')
            .setDescription(boosters.map(m => `• ${m.user.tag} (depuis <t:${Math.floor(m.premiumSinceTimestamp/1000)}:R>)`).join('\n').slice(0, 4096));
        
        if (isCache) {
            embed.setFooter({ text: '⚠️ Rate Limit Discord : Résultats basés sur le cache.' });
        }

        await interaction.editReply({ embeds: [embed] });
    }
};