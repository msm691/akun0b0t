const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('alladmin')
        .setDescription('Liste tous les administrateurs du serveur (Premium).'),

    async execute(interaction) {
        await interaction.deferReply();

        let members;
        let isCache = false;

        try {
            // On essaie de récupérer la liste fraîche
            members = await interaction.guild.members.fetch();
        } catch (error) {
            // Si Discord nous bloque (Rate Limit), on utilise le cache
            console.warn("Rate limit hit on members.fetch(), using cache instead.");
            members = interaction.guild.members.cache;
            isCache = true;
        }
        
        // Filtrer ceux qui ont la permission ADMIN
        const admins = members.filter(m => m.permissions.has(PermissionFlagsBits.Administrator) && !m.user.bot);

        const embed = new EmbedBuilder()
            .setTitle(`👮 Administrateurs (${admins.size})`)
            .setColor('#FFD700')
            .setDescription(admins.map(m => `• ${m.user.tag} (<@${m.id}>)`).join('\n').slice(0, 4096));

        if (isCache) {
            embed.setFooter({ text: '⚠️ Rate Limit Discord : Résultats basés sur le cache (peut être incomplet).' });
        }

        await interaction.editReply({ embeds: [embed] });
    }
};