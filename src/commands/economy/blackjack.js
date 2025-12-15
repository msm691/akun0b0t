const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType, EmbedBuilder } = require('discord.js');
const economyDb = require('../../utils/economyDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('blackjack')
        .setDescription('Joue au Blackjack contre le bot.')
        .addIntegerOption(o => o.setName('mise').setDescription('Ta mise').setRequired(true).setMinValue(10)),

    async execute(interaction) {
        const mise = interaction.options.getInteger('mise');
        const userId = interaction.user.id;
        const guildId = interaction.guildId;
        const userEco = economyDb.getUser(userId, guildId);
        const symbol = economyDb.getSettings(guildId).currency_symbol;

        if (userEco.cash < mise) return interaction.reply({ content: '❌ Pas assez d\'argent.', ephemeral: true });

        // Retrait de la mise au début
        economyDb.removeMoney(userId, guildId, mise);

        // --- LOGIQUE DU JEU ---
        const suits = ['♠️', '♥️', '♦️', '♣️'];
        const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

        const drawCard = () => {
            const suit = suits[Math.floor(Math.random() * suits.length)];
            const value = values[Math.floor(Math.random() * values.length)];
            let weight = parseInt(value);
            if (['J', 'Q', 'K'].includes(value)) weight = 10;
            if (value === 'A') weight = 11;
            return { display: `${value}${suit}`, weight: weight, raw: value };
        };

        const calculateScore = (hand) => {
            let score = 0;
            let aces = 0;
            hand.forEach(card => {
                score += card.weight;
                if (card.raw === 'A') aces++;
            });
            while (score > 21 && aces > 0) {
                score -= 10;
                aces--;
            }
            return score;
        };

        let playerHand = [drawCard(), drawCard()];
        let dealerHand = [drawCard(), drawCard()];

        // Construction de l'embed
        const getEmbed = (reveal = false) => {
            const playerScore = calculateScore(playerHand);
            let dealerScore = calculateScore(dealerHand);
            
            // Si on ne révèle pas, on cache la 2ème carte du dealer
            let dealerString = reveal 
                ? dealerHand.map(c => c.display).join(' ') + ` (**${dealerScore}**)`
                : `${dealerHand[0].display} 🎴`;

            const embed = new EmbedBuilder()
                .setTitle('🃏 Blackjack')
                .setColor('#2F3136')
                .addFields(
                    { name: `Mise`, value: `${mise} ${symbol}`, inline: true },
                    { name: `Toi`, value: `${playerHand.map(c => c.display).join(' ')} (**${playerScore}**)` },
                    { name: `Akuno (Croupier)`, value: dealerString }
                );
            return { embed, playerScore, dealerScore };
        };

        // Boutons
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('hit').setLabel('Carte').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('stand').setLabel('Rester').setStyle(ButtonStyle.Secondary)
        );

        let { embed, playerScore } = getEmbed(false);
        
        // Blackjack naturel ?
        if (playerScore === 21) {
            economyDb.addMoney(userId, guildId, Math.ceil(mise * 2.5)); // x2.5
            embed.setColor('#F1C40F').setDescription(`🔥 **BLACKJACK !** Tu gagnes **${Math.ceil(mise * 2.5)} ${symbol}** !`);
            return interaction.reply({ embeds: [embed] });
        }

        const msg = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });

        const collector = msg.createMessageComponentCollector({ componentType: ComponentType.Button, time: 30000 });

        collector.on('collect', async i => {
            if (i.user.id !== userId) return i.reply({ content: 'Pas ta partie !', ephemeral: true });
            
            await i.deferUpdate();

            if (i.customId === 'hit') {
                playerHand.push(drawCard());
                const status = getEmbed(false);
                
                if (status.playerScore > 21) {
                    collector.stop('bust');
                } else {
                    await msg.edit({ embeds: [status.embed] });
                }
            } else if (i.customId === 'stand') {
                collector.stop('stand');
            }
        });

        collector.on('end', async (collected, reason) => {
            let { embed, playerScore, dealerScore } = getEmbed(true);
            let winAmount = 0;
            let resultText = "";

            // Dealer joue
            if (reason === 'stand') {
                while (dealerScore < 17) {
                    dealerHand.push(drawCard());
                    dealerScore = calculateScore(dealerHand);
                }
                // Recalcul après pioche du dealer
                const finalState = getEmbed(true);
                embed = finalState.embed;
                dealerScore = finalState.dealerScore;
            }

            if (reason === 'bust' || playerScore > 21) {
                embed.setColor('#E74C3C');
                resultText = `💥 **Tu as sauté (Bust) !** Tu perds ta mise.`;
            } else if (dealerScore > 21) {
                winAmount = mise * 2;
                embed.setColor('#2ECC71');
                resultText = `🎉 **Le croupier a sauté !** Tu gagnes **${winAmount} ${symbol}** !`;
            } else if (playerScore > dealerScore) {
                winAmount = mise * 2;
                embed.setColor('#2ECC71');
                resultText = `🎉 **Victoire !** Tu as ${playerScore} contre ${dealerScore}. Tu gagnes **${winAmount} ${symbol}** !`;
            } else if (playerScore === dealerScore) {
                winAmount = mise; // Remboursement
                embed.setColor('#95A5A6');
                resultText = `🤝 **Égalité (Push).** Tu récupères ta mise.`;
            } else {
                embed.setColor('#E74C3C');
                resultText = `💸 **Le croupier gagne** (${dealerScore} vs ${playerScore}).`;
            }

            if (winAmount > 0) economyDb.addMoney(userId, guildId, winAmount);
            
            embed.setDescription(resultText);
            await msg.edit({ embeds: [embed], components: [] });
        });
    }
};