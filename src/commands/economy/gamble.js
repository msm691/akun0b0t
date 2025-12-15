const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economyDb = require('../../utils/economyDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('gamble')
        .setDescription('Jeux d\'argent et de hasard.')
        // --- COINFLIP ---
        .addSubcommand(sub =>
            sub.setName('coinflip')
                .setDescription('Pile ou Face (Double ou rien)')
                .addStringOption(o => o.setName('choix').setDescription('Pile ou Face ?').setRequired(true).addChoices({ name: 'Pile', value: 'pile' }, { name: 'Face', value: 'face' }))
                .addIntegerOption(o => o.setName('mise').setDescription('Somme à parier').setRequired(true).setMinValue(10)))
        // --- SLOTS ---
        .addSubcommand(sub =>
            sub.setName('slots')
                .setDescription('Machine à sous (Jackpot x10)')
                .addIntegerOption(o => o.setName('mise').setDescription('Somme à parier').setRequired(true).setMinValue(10)))
        // --- ROULETTE ---
        .addSubcommand(sub =>
            sub.setName('roulette')
                .setDescription('Roulette Casino')
                .addIntegerOption(o => o.setName('mise').setDescription('Somme à parier').setRequired(true).setMinValue(10))
                .addStringOption(o => o.setName('pari')
                    .setDescription('Sur quoi parier ?')
                    .setRequired(true)
                    .addChoices(
                        { name: '🔴 Rouge (x2)', value: 'rouge' },
                        { name: '⚫ Noir (x2)', value: 'noir' },
                        { name: '🟢 Vert (x14)', value: 'vert' },
                        { name: 'pair (x2)', value: 'pair' },
                        { name: 'impair (x2)', value: 'impair' }
                    ))),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const guildId = interaction.guildId;
        const userId = interaction.user.id;
        const mise = interaction.options.getInteger('mise');
        
        const user = economyDb.getUser(userId, guildId);
        const config = economyDb.getSettings(guildId);
        const symbol = config.currency_symbol;

        // Vérification Solde
        if (user.cash < mise) {
            return interaction.reply({ content: `❌ Tu n'as pas assez d'argent en main ! (Solde: ${user.cash} ${symbol})`, ephemeral: true });
        }

        // --- COINFLIP ---
        if (sub === 'coinflip') {
            const choix = interaction.options.getString('choix');
            const result = Math.random() < 0.5 ? 'pile' : 'face';
            const win = choix === result;

            if (win) {
                economyDb.addMoney(userId, guildId, mise); // Gagne sa mise (donc x2 au total car il garde sa mise)
                return interaction.reply(`🪙 C'est tombé sur **${result.toUpperCase()}** ! Tu gagnes **${mise} ${symbol}**.`);
            } else {
                economyDb.removeMoney(userId, guildId, mise);
                return interaction.reply(`🪙 C'est tombé sur **${result.toUpperCase()}**... Tu perds ta mise.`);
            }
        }

        // --- SLOTS ---
        if (sub === 'slots') {
            const items = ['🍒', '🍋', '🍇', '🍉', '🔔', '💎', '7️⃣'];
            // Génération de 3 symboles
            const a = items[Math.floor(Math.random() * items.length)];
            const b = items[Math.floor(Math.random() * items.length)];
            const c = items[Math.floor(Math.random() * items.length)];

            const grid = `| ${a} | ${b} | ${c} |`;
            let gain = 0;
            let message = "";

            if (a === b && b === c) {
                // Jackpot (3 identiques)
                gain = mise * 10;
                message = `🎰 **JACKPOT !!!** Tu gagnes **${gain} ${symbol}** !`;
                economyDb.addMoney(userId, guildId, gain - mise); // On ajoute le gain net
            } else if (a === b || b === c || a === c) {
                // Petite victoire (2 identiques)
                gain = mise * 2;
                message = `🎰 Pas mal ! Tu gagnes **${gain} ${symbol}** !`;
                economyDb.addMoney(userId, guildId, gain - mise);
            } else {
                // Perdu
                message = `🎰 Perdu... Réessaie !`;
                economyDb.removeMoney(userId, guildId, mise);
            }

            return interaction.reply(`${grid}\n${message}`);
        }

        // --- ROULETTE ---
        if (sub === 'roulette') {
            const pari = interaction.options.getString('pari');
            
            // Simulation Roulette (0-36)
            // 0 = Vert
            // 1-10 & 19-28 : Impairs = Rouge, Pairs = Noir
            // 11-18 & 29-36 : Impairs = Noir, Pairs = Rouge
            const number = Math.floor(Math.random() * 37);
            
            let color = 'vert';
            if (number !== 0) {
                if ((number >= 1 && number <= 10) || (number >= 19 && number <= 28)) {
                    color = (number % 2 !== 0) ? 'rouge' : 'noir';
                } else {
                    color = (number % 2 !== 0) ? 'noir' : 'rouge';
                }
            }

            // Détermination Victoire
            let win = false;
            let multiplier = 0;

            if (pari === 'vert' && color === 'vert') { win = true; multiplier = 14; }
            else if (pari === 'rouge' && color === 'rouge') { win = true; multiplier = 2; }
            else if (pari === 'noir' && color === 'noir') { win = true; multiplier = 2; }
            else if (pari === 'pair' && number !== 0 && number % 2 === 0) { win = true; multiplier = 2; }
            else if (pari === 'impair' && number !== 0 && number % 2 !== 0) { win = true; multiplier = 2; }

            const colorEmoji = color === 'rouge' ? '🔴' : color === 'noir' ? '⚫' : '🟢';

            if (win) {
                const gain = mise * multiplier;
                economyDb.addMoney(userId, guildId, gain - mise); // Gain Net
                return interaction.reply(`${colorEmoji} La boule s'arrête sur le **${number}** (${color}).\n🎉 **GAGNÉ !** Tu remportes **${gain} ${symbol}**.`);
            } else {
                economyDb.removeMoney(userId, guildId, mise);
                return interaction.reply(`${colorEmoji} La boule s'arrête sur le **${number}** (${color}).\n💸 **PERDU !** Ta mise est partie.`);
            }
        }
    }
};