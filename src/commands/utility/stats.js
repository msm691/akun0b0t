const { SlashCommandBuilder, EmbedBuilder, version } = require('discord.js');
const os = require('os');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('Affiche les statistiques du bot.'),

    async execute(interaction) {
        const uptime = process.uptime();
        const days = Math.floor(uptime / 86400);
        const hours = Math.floor(uptime / 3600) % 24;
        const minutes = Math.floor(uptime / 60) % 60;

        const embed = new EmbedBuilder()
            .setTitle('Statistiques du Bot')
            .setColor('#2ecc71')
            .addFields(
                { name: '💻 Serveurs', value: `${interaction.client.guilds.cache.size}`, inline: true },
                { name: '👥 Utilisateurs', value: `${interaction.client.users.cache.size}`, inline: true },
                { name: '⏱️ Uptime', value: `${days}j ${hours}h ${minutes}m`, inline: true },
                { name: '🧠 Mémoire', value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`, inline: true },
                { name: '🐧 OS', value: `${os.type()} ${os.release()}`, inline: true },
                { name: '📚 Discord.js', value: `v${version}`, inline: true }
            );

        await interaction.reply({ embeds: [embed] });
    }
};