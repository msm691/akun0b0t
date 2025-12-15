const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economyDb = require('../../utils/economyDb');
const levelDb = require('../../utils/levelDb');
const warnSystem = require('../../utils/warnSystem');
const premiumSystem = require('../../utils/premium');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('profile')
        .setDescription('Affiche la carte de profil complète d\'un membre.')
        .addUserOption(opt => 
            opt.setName('membre')
                .setDescription('Le membre dont tu veux voir le profil')),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('membre') || interaction.user;
        const member = interaction.guild.members.cache.get(targetUser.id);
        const guildId = interaction.guildId;

        // 1. Récupération des Données
        // On utilise des valeurs par défaut au cas où l'utilisateur est nouveau
        const ecoData = economyDb.getUser(targetUser.id, guildId) || { cash: 0, bank: 0, team_id: null };
        const xpData = levelDb.getUser(targetUser.id, guildId) || { level: 0, xp: 0 };
        const warns = warnSystem.getWarnings(guildId, targetUser.id);
        const isPremium = premiumSystem.isPremium(targetUser.id);

        // 2. Récupération du nom de la Team
        let teamName = "Aucune";
        if (ecoData.team_id) {
            const team = economyDb.getTeam(ecoData.team_id);
            if (team) teamName = team.name;
        }

        // 3. Calcul de la richesse totale
        const totalMoney = ecoData.cash + ecoData.bank;
        const config = economyDb.getSettings(guildId); // Pour avoir le symbole monétaire

        // 4. Construction de l'Embed
        const embed = new EmbedBuilder()
            .setTitle(`👤 Profil de ${targetUser.username}`)
            .setThumbnail(targetUser.displayAvatarURL({ dynamic: true, size: 256 }))
            .setColor(member ? member.displayHexColor : '#0099ff')
            .addFields(
                { 
                    name: '📜 Informations', 
                    value: `🗓️ **Arrivée :** <t:${Math.floor(member.joinedTimestamp / 1000)}:d>\n💎 **Premium :** ${isPremium ? '✅ OUI' : '❌ NON'}`, 
                    inline: false 
                },
                { 
                    name: '🧪 Progression', 
                    value: `📊 **Niveau :** ${xpData.level}\n✨ **XP :** ${xpData.xp}`, 
                    inline: true 
                },
                { 
                    name: '💰 Économie', 
                    value: `💵 **Total :** ${totalMoney} ${config.currency_symbol}\n🏴‍☠️ **Team :** ${teamName}`, 
                    inline: true 
                },
                { 
                    name: '⚖️ Casier Judiciaire', 
                    value: `⚠️ **Avertissements :** ${warns.length}`, 
                    inline: false 
                }
            )
            .setFooter({ text: `ID: ${targetUser.id}` })
            .setTimestamp();

        // Ajout d'un petit badge visuel dans la description si Premium
        if (isPremium) {
            embed.setDescription('🌟 **Membre Premium Vérifié**');
        }

        await interaction.reply({ embeds: [embed] });
    }
};