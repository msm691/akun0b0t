const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require('discord.js');
const economyDb = require('../../utils/economyDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('eco-admin')
        .setDescription('Administration du système économique.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        // --- CONFIGURATION ---
        .addSubcommandGroup(group => 
            group.setName('config')
                .setDescription('Modifier les paramètres de l\'économie')
                .addSubcommand(sub => 
                    sub.setName('view')
                       .setDescription('Voir la configuration actuelle'))
                .addSubcommand(sub => 
                    sub.setName('symbol')
                       .setDescription('Changer le symbole monétaire')
                       .addStringOption(o => o.setName('emoji').setDescription('Le nouvel émoji').setRequired(true)))
                .addSubcommand(sub => 
                    sub.setName('start_balance')
                       .setDescription('Argent de départ')
                       .addIntegerOption(o => o.setName('montant').setDescription('Montant').setRequired(true)))
                .addSubcommand(sub => 
                    sub.setName('daily')
                       .setDescription('Configurer la récompense quotidienne (Free)')
                       .addIntegerOption(o => o.setName('min').setDescription('Minimum').setRequired(true))
                       .addIntegerOption(o => o.setName('max').setDescription('Maximum').setRequired(true)))
        )
        // --- GESTION ARGENT ---
        .addSubcommandGroup(group =>
            group.setName('manage')
                .setDescription('Gérer l\'argent des membres')
                .addSubcommand(sub =>
                    sub.setName('add')
                        .setDescription('Ajouter de l\'argent')
                        .addUserOption(o => o.setName('user').setDescription('Membre').setRequired(true))
                        .addIntegerOption(o => o.setName('montant').setDescription('Montant').setRequired(true)))
                .addSubcommand(sub =>
                    sub.setName('remove')
                        .setDescription('Retirer de l\'argent')
                        .addUserOption(o => o.setName('user').setDescription('Membre').setRequired(true))
                        .addIntegerOption(o => o.setName('montant').setDescription('Montant').setRequired(true)))
                .addSubcommand(sub =>
                    sub.setName('reset_all')
                        .setDescription('⚠ RÉINITIALISER TOUTE L\'ÉCONOMIE (Irréversible)'))
        ),

    async execute(interaction) {
        const group = interaction.options.getSubcommandGroup();
        const sub = interaction.options.getSubcommand();
        const guildId = interaction.guildId;

        // --- GROUPE CONFIG ---
        if (group === 'config') {
            if (sub === 'view') {
                const conf = economyDb.getSettings(guildId);
                const embed = new EmbedBuilder()
                    .setTitle(`⚙️ Configuration Économie - ${interaction.guild.name}`)
                    .setColor('#2b2d31')
                    .addFields(
                        { name: 'Symbole', value: conf.currency_symbol, inline: true },
                        { name: 'Départ', value: `${conf.start_balance}`, inline: true },
                        { name: 'Daily (Free)', value: `${conf.daily_min} - ${conf.daily_max}`, inline: true },
                        { name: 'Cooldowns', value: `Daily: ${conf.daily_cooldown/3600000}h`, inline: true }
                    );
                return interaction.reply({ embeds: [embed] });
            }

            if (sub === 'symbol') {
                const emoji = interaction.options.getString('emoji');
                economyDb.updateSetting(guildId, 'currency_symbol', emoji);
                return interaction.reply(`✅ Symbole changé pour : ${emoji}`);
            }

            if (sub === 'start_balance') {
                const amount = interaction.options.getInteger('montant');
                economyDb.updateSetting(guildId, 'start_balance', amount);
                return interaction.reply(`✅ Argent de départ fixé à : **${amount}**`);
            }

            if (sub === 'daily') {
                const min = interaction.options.getInteger('min');
                const max = interaction.options.getInteger('max');
                economyDb.updateSetting(guildId, 'daily_min', min);
                economyDb.updateSetting(guildId, 'daily_max', max);
                return interaction.reply(`✅ Daily configuré : Entre **${min}** et **${max}**.`);
            }
        }

        // --- GROUPE MANAGE ---
        if (group === 'manage') {
            if (sub === 'reset_all') {
                economyDb.resetEconomy(guildId);
                return interaction.reply('⚠️ **ÉCONOMIE RÉINITIALISÉE !** Tout le monde est reparti à zéro.');
            }

            const target = interaction.options.getUser('user');
            const amount = interaction.options.getInteger('montant');
            const conf = economyDb.getSettings(guildId);

            if (sub === 'add') {
                economyDb.addMoney(target.id, guildId, amount);
                return interaction.reply(`✅ Ajouté **${amount} ${conf.currency_symbol}** à ${target.tag}.`);
            }

            if (sub === 'remove') {
                economyDb.removeMoney(target.id, guildId, amount);
                return interaction.reply(`✅ Retiré **${amount} ${conf.currency_symbol}** à ${target.tag}.`);
            }
        }
    }
};