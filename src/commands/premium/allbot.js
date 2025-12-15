const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('allbot')
        .setDescription('Liste tous les bots du serveur (Premium).'),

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

        const bots = members.filter(m => m.user.bot);

        const embed = new EmbedBuilder()
            .setTitle(`🤖 Bots du serveur (${bots.size})`)
            .setColor('#7289DA')
            .setDescription(bots.map(m => `• ${m.user.tag}`).join('\n').slice(0, 4096));

        if (isCache) {
            embed.setFooter({ text: '⚠️ Rate Limit Discord : Résultats basés sur le cache.' });
        }

        await interaction.editReply({ embeds: [embed] });
    }
};