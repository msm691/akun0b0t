const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ms = require('ms');

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('giveaway')
        .setDescription('Lance un concours rapide - Premium.')
        .addStringOption(opt => 
            opt.setName('duree')
                .setDescription('Durée (ex: 1m, 1h, 1d)')
                .setRequired(true))
        .addStringOption(opt => 
            opt.setName('cadeau')
                .setDescription('Ce qu\'il y a à gagner')
                .setRequired(true))
        .addIntegerOption(opt => 
            opt.setName('gagnants')
                .setDescription('Nombre de gagnants (défaut 1)')),

    async execute(interaction) {
        const durationStr = interaction.options.getString('duree');
        const prize = interaction.options.getString('cadeau');
        const winnerCount = interaction.options.getInteger('gagnants') || 1;

        const duration = ms(durationStr);
        if (!duration || duration > 2592000000) { // Max 30 jours
            return interaction.reply({ content: '❌ Durée invalide (Max 30j).', ephemeral: true });
        }

        const endTime = Math.floor((Date.now() + duration) / 1000);

        const embed = new EmbedBuilder()
            .setTitle('🎉 GIVEAWAY 🎉')
            .setDescription(`**Prix :** ${prize}\n**Gagnants :** ${winnerCount}\n**Fin :** <t:${endTime}:R>`)
            .setColor('#FF0000')
            .setFooter({ text: 'Réagissez avec 🎉 pour participer !' });

        const message = await interaction.reply({ embeds: [embed], fetchReply: true });
        await message.react('🎉');

        // Compte à rebours
        setTimeout(async () => {
            try {
                // On recharge le message pour avoir les réactions à jour
                const fetchedMsg = await interaction.channel.messages.fetch(message.id);
                if (!fetchedMsg) return;

                const reactions = fetchedMsg.reactions.cache.get('🎉');
                // On récupère les utilisateurs (sauf le bot)
                const users = await reactions.users.fetch();
                const validEntries = users.filter(u => !u.bot);

                if (validEntries.size === 0) {
                    return interaction.channel.send(`😕 Personne n'a participé au giveaway pour **${prize}**...`);
                }

                // Tirage au sort
                const winners = validEntries.random(Math.min(winnerCount, validEntries.size));
                const winnersText = Array.isArray(winners) 
                    ? winners.map(u => `<@${u.id}>`).join(', ') 
                    : `<@${winners.id}>`;

                const winEmbed = new EmbedBuilder()
                    .setTitle('🎉 FIN DU GIVEAWAY !')
                    .setDescription(`**Prix :** ${prize}\n**Gagnant(s) :** ${winnersText}`)
                    .setColor('#00FF00');

                await interaction.channel.send({ content: winnersText, embeds: [winEmbed] });

            } catch (error) {
                console.error("Erreur Giveaway:", error);
            }
        }, duration);
    }
};