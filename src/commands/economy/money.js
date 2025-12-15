const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economyDb = require('../../utils/economyDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('money')
        .setDescription('Commandes d\'économie publique.')
        .addSubcommand(sub => 
            sub.setName('balance')
                .setDescription('Voir votre solde (ou celui d\'un autre)')
                .addUserOption(o => o.setName('user').setDescription('L\'utilisateur')))
        .addSubcommand(sub => 
            sub.setName('daily')
                .setDescription('Récupérer votre récompense gratuite (Free)'))
        .addSubcommand(sub => 
            sub.setName('pay')
                .setDescription('Donner de l\'argent à quelqu\'un')
                .addUserOption(o => o.setName('user').setDescription('Le destinataire').setRequired(true))
                .addIntegerOption(o => o.setName('montant').setDescription('La somme').setRequired(true).setMinValue(1)))
        .addSubcommand(sub => 
            sub.setName('leaderboard')
                .setDescription('Le classement des plus riches')),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const guildId = interaction.guildId;
        const config = economyDb.getSettings(guildId);
        const currency = config.currency_symbol;

        // --- BALANCE ---
        if (sub === 'balance') {
            const target = interaction.options.getUser('user') || interaction.user;
            const user = economyDb.getUser(target.id, guildId);

            const embed = new EmbedBuilder()
                .setTitle(`Portefeuille de ${target.username}`)
                .setColor('#FFD700')
                .addFields(
                    { name: 'Espèces', value: `${user.cash} ${currency}`, inline: true },
                    { name: 'Banque', value: `${user.bank} ${currency}`, inline: true },
                    { name: 'Total', value: `${user.cash + user.bank} ${currency}`, inline: true }
                );
            return interaction.reply({ embeds: [embed] });
        }

        // --- DAILY (FREE) ---
        if (sub === 'daily') {
            const user = economyDb.getUser(interaction.user.id, guildId);
            const now = Date.now();
            const cooldown = config.daily_cooldown;

            if (now - user.last_daily < cooldown) {
                const remaining = Math.ceil((cooldown - (now - user.last_daily)) / 3600000); // En heures
                return interaction.reply({ content: `⏳ Reviens dans **${remaining} heures** pour ta récompense.`, ephemeral: true });
            }

            const reward = Math.floor(Math.random() * (config.daily_max - config.daily_min + 1)) + config.daily_min;
            economyDb.addMoney(interaction.user.id, guildId, reward);
            economyDb.setLastDaily(interaction.user.id, guildId);

            return interaction.reply(`🎁 Tu as récupéré **${reward} ${currency}** !`);
        }

        // --- PAY (GIVE) ---
        if (sub === 'pay') {
            const target = interaction.options.getUser('user');
            const amount = interaction.options.getInteger('montant');
            const sender = economyDb.getUser(interaction.user.id, guildId);

            if (target.id === interaction.user.id || target.bot) {
                return interaction.reply({ content: '❌ Transaction impossible.', ephemeral: true });
            }

            if (sender.cash < amount) {
                return interaction.reply({ content: `❌ Tu n'as pas assez d'argent en espèces (Solde: ${sender.cash} ${currency}).`, ephemeral: true });
            }

            economyDb.removeMoney(interaction.user.id, guildId, amount);
            economyDb.addMoney(target.id, guildId, amount);

            return interaction.reply(`💸 Vous avez donné **${amount} ${currency}** à **${target.username}**.`);
        }

        // --- LEADERBOARD ---
        if (sub === 'leaderboard') {
            const top = economyDb.getLeaderboard(guildId, 10);
            if (top.length === 0) return interaction.reply('Le classement est vide.');

            const embed = new EmbedBuilder()
                .setTitle(`🏆 Classement Richesse - ${interaction.guild.name}`)
                .setColor('#FFA500');

            const desc = top.map((u, i) => {
                let medal = '▫️';
                if (i===0) medal = '🥇'; else if (i===1) medal = '🥈'; else if (i===2) medal = '🥉';
                return `${medal} **#${i+1}** <@${u.user_id}> : **${u.cash + u.bank} ${currency}**`;
            }).join('\n');

            embed.setDescription(desc);
            return interaction.reply({ embeds: [embed] });
        }
    }
};