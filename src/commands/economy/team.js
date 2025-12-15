const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const economyDb = require('../../utils/economyDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('team')
        .setDescription('Système de Teams / Clans.')
        .addSubcommand(sub => sub.setName('create').setDescription('Créer une team (coût: 1000)').addStringOption(o => o.setName('nom').setDescription('Nom de la team').setRequired(true)))
        .addSubcommand(sub => sub.setName('info').setDescription('Voir les infos de ta team ou d\'une autre').addUserOption(o => o.setName('membre').setDescription('Voir la team de...')))
        .addSubcommand(sub => sub.setName('join').setDescription('Rejoindre une team').addStringOption(o => o.setName('nom').setDescription('Nom exact de la team').setRequired(true)))
        .addSubcommand(sub => sub.setName('leave').setDescription('Quitter ta team actuelle'))
        .addSubcommand(sub => sub.setName('deposit').setDescription('Déposer de l\'argent dans la banque de team').addIntegerOption(o => o.setName('montant').setDescription('Montant').setRequired(true)))
        .addSubcommand(sub => sub.setName('withdraw').setDescription('Retirer de l\'argent (Capitaine uniquement)').addIntegerOption(o => o.setName('montant').setDescription('Montant').setRequired(true)))
        .addSubcommand(sub => sub.setName('kick').setDescription('Expulser un membre (Capitaine uniquement)').addUserOption(o => o.setName('membre').setDescription('Membre à virer').setRequired(true)))
        .addSubcommand(sub => sub.setName('delete').setDescription('Dissoudre la team (Capitaine uniquement)'))
        .addSubcommand(sub => sub.setName('top').setDescription('Classement des teams les plus riches')),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const guildId = interaction.guildId;
        const userId = interaction.user.id;
        const userEco = economyDb.getUser(userId, guildId);
        const config = economyDb.getSettings(guildId);
        const symbol = config.currency_symbol;

        // --- CREATE ---
        if (sub === 'create') {
            const name = interaction.options.getString('nom');
            const cost = 1000; // Prix fixe pour créer une team

            if (userEco.team_id) return interaction.reply({ content: '❌ Tu es déjà dans une team ! Quitte-la d\'abord.', flags: MessageFlags.Ephemeral });
            if (userEco.cash < cost) return interaction.reply({ content: `❌ Il faut **${cost} ${symbol}** pour créer une team.`, flags: MessageFlags.Ephemeral });
            if (economyDb.getTeamByName(guildId, name)) return interaction.reply({ content: '❌ Ce nom de team est déjà pris.', flags: MessageFlags.Ephemeral });

            economyDb.removeMoney(userId, guildId, cost);
            const teamId = economyDb.createTeam(guildId, name, userId);

            return interaction.reply(`✅ Team **${name}** créée avec succès ! Tu es le capitaine.`);
        }

        // --- INFO ---
        if (sub === 'info') {
            const targetUser = interaction.options.getUser('membre') || interaction.user;
            const targetEco = economyDb.getUser(targetUser.id, guildId);

            if (!targetEco.team_id) return interaction.reply({ content: `${targetUser.username} n'est pas dans une team.`, flags: MessageFlags.Ephemeral });

            const team = economyDb.getTeam(targetEco.team_id);
            const members = economyDb.getTeamMembers(team.id);

            const embed = new EmbedBuilder()
                .setTitle(`🛡️ Team : ${team.name}`)
                .setColor('#9b59b6')
                .addFields(
                    { name: '👑 Capitaine', value: `<@${team.captain_id}>`, inline: true },
                    { name: '💰 Banque', value: `${team.balance} ${symbol}`, inline: true },
                    { name: `👥 Membres (${members.length})`, value: members.map(m => `<@${m.user_id}>`).join(', ').slice(0, 1024) || 'Aucun' }
                );

            return interaction.reply({ embeds: [embed] });
        }

        // --- JOIN ---
        if (sub === 'join') {
            const name = interaction.options.getString('nom');
            const team = economyDb.getTeamByName(guildId, name);

            if (!team) return interaction.reply({ content: '❌ Team introuvable.', flags: MessageFlags.Ephemeral });
            if (userEco.team_id) return interaction.reply({ content: '❌ Tu es déjà dans une team.', flags: MessageFlags.Ephemeral });

            economyDb.setUserTeam(userId, guildId, team.id);
            return interaction.reply(`✅ Tu as rejoint la team **${team.name}** !`);
        }

        // --- LEAVE ---
        if (sub === 'leave') {
            if (!userEco.team_id) return interaction.reply({ content: '❌ Tu n\'as pas de team.', flags: MessageFlags.Ephemeral });
            
            const team = economyDb.getTeam(userEco.team_id);
            if (team.captain_id === userId) return interaction.reply({ content: '❌ Le capitaine ne peut pas quitter. Transfère le lead ou supprime la team (`/team delete`).', flags: MessageFlags.Ephemeral });

            economyDb.setUserTeam(userId, guildId, null);
            return interaction.reply(`👋 Tu as quitté la team **${team.name}**.`);
        }

        // --- DEPOSIT ---
        if (sub === 'deposit') {
            const amount = interaction.options.getInteger('montant');
            if (!userEco.team_id) return interaction.reply({ content: '❌ Tu n\'as pas de team.', flags: MessageFlags.Ephemeral });
            if (userEco.cash < amount) return interaction.reply({ content: '❌ Pas assez d\'argent en main.', flags: MessageFlags.Ephemeral });

            economyDb.removeMoney(userId, guildId, amount);
            economyDb.addTeamMoney(userEco.team_id, amount);
            return interaction.reply(`💸 Tu as déposé **${amount} ${symbol}** dans la banque de team.`);
        }

        // --- WITHDRAW (Captain Only) ---
        if (sub === 'withdraw') {
            const amount = interaction.options.getInteger('montant');
            if (!userEco.team_id) return interaction.reply({ content: '❌ Pas de team.', flags: MessageFlags.Ephemeral });
            
            const team = economyDb.getTeam(userEco.team_id);
            if (team.captain_id !== userId) return interaction.reply({ content: '⛔ Seul le capitaine peut retirer de l\'argent.', flags: MessageFlags.Ephemeral });
            if (team.balance < amount) return interaction.reply({ content: '❌ La banque de team n\'a pas assez de fonds.', flags: MessageFlags.Ephemeral });

            economyDb.removeTeamMoney(team.id, amount);
            economyDb.addMoney(userId, guildId, amount);
            return interaction.reply(`✅ Tu as retiré **${amount} ${symbol}** de la banque.`);
        }

        // --- KICK (Captain Only) ---
        if (sub === 'kick') {
            const target = interaction.options.getUser('membre');
            if (!userEco.team_id) return interaction.reply({ content: '❌ Pas de team.', flags: MessageFlags.Ephemeral });

            const team = economyDb.getTeam(userEco.team_id);
            if (team.captain_id !== userId) return interaction.reply({ content: '⛔ Seul le capitaine peut expulser.', flags: MessageFlags.Ephemeral });

            const targetEco = economyDb.getUser(target.id, guildId);
            if (targetEco.team_id != team.id) return interaction.reply({ content: '❌ Ce membre n\'est pas dans ta team.', flags: MessageFlags.Ephemeral });
            if (target.id === userId) return interaction.reply({ content: '❌ Tu ne peux pas t\'auto-kick.', flags: MessageFlags.Ephemeral });

            economyDb.setUserTeam(target.id, guildId, null);
            return interaction.reply(`👢 **${target.username}** a été viré de la team.`);
        }

        // --- DELETE (Captain Only) ---
        if (sub === 'delete') {
            if (!userEco.team_id) return interaction.reply({ content: '❌ Pas de team.', flags: MessageFlags.Ephemeral });
            const team = economyDb.getTeam(userEco.team_id);
            if (team.captain_id !== userId) return interaction.reply({ content: '⛔ Seul le capitaine peut dissoudre la team.', flags: MessageFlags.Ephemeral });

            economyDb.deleteTeam(team.id);
            return interaction.reply(`🗑️ La team **${team.name}** a été dissoute.`);
        }

        // --- TOP ---
        if (sub === 'top') {
            const top = economyDb.getTeamLeaderboard(guildId);
            if (top.length === 0) return interaction.reply('Aucune team pour le moment.');

            const embed = new EmbedBuilder()
                .setTitle(`🏆 Classement des Teams - ${interaction.guild.name}`)
                .setColor('#FFD700');

            const desc = top.map((t, i) => {
                let medal = '▫️';
                if (i===0) medal = '🥇'; else if (i===1) medal = '🥈'; else if (i===2) medal = '🥉';
                return `${medal} **#${i+1} ${t.name}** : ${t.balance} ${symbol}`;
            }).join('\n');

            embed.setDescription(desc);
            return interaction.reply({ embeds: [embed] });
        }
    }
};