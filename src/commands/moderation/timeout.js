const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const ms = require('ms');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('timeout') // Changement du nom ici
        .setDescription('Exclut temporairement un membre (Mute).')
        .addUserOption(opt => opt.setName('membre').setDescription('Le membre à exclure').setRequired(true))
        .addStringOption(opt => opt.setName('duree').setDescription('Durée (ex: 10m, 1h, 1d, 1w)').setRequired(true))
        .addStringOption(opt => opt.setName('raison').setDescription('Raison de l\'exclusion').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const targetUser = interaction.options.getMember('membre');
        const durationStr = interaction.options.getString('duree');
        const reason = interaction.options.getString('raison');

        // 1. Vérifications
        if (!targetUser) {
            return interaction.reply({ content: '❌ Ce membre n\'est pas sur le serveur.', flags: MessageFlags.Ephemeral });
        }

        if (!targetUser.moderatable) {
            return interaction.reply({ content: '❌ Je ne peux pas timeout ce membre (Rôle supérieur ou Admin).', flags: MessageFlags.Ephemeral });
        }

        if (interaction.user.id !== interaction.guild.ownerId && 
            interaction.member.roles.highest.position <= targetUser.roles.highest.position) {
            return interaction.reply({ content: '❌ Vous ne pouvez pas timeout quelqu\'un de plus gradé que vous.', flags: MessageFlags.Ephemeral });
        }

        // 2. Calcul du temps
        const duration = ms(durationStr);
        if (!duration || duration < 10000 || duration > 2419200000) { 
            return interaction.reply({ content: '❌ Durée invalide (Min 10s, Max 28 jours).', flags: MessageFlags.Ephemeral });
        }

        try {
            // 3. Application du Timeout
            await targetUser.timeout(duration, reason);

            // 4. Envoi MP
            try {
                await targetUser.send(`⏳ Vous avez été **exclu temporairement** (Timeout) de **${interaction.guild.name}** pendant **${durationStr}**.\n📝 Raison : ${reason}`);
            } catch (e) {}

            // 5. Réponse
            await interaction.reply(`⏳ **${targetUser.user.tag}** a été timeout pendant **${durationStr}**.\n📝 Raison: ${reason}`);

            // 6. Logs
            await logAction(interaction.guild, 'MODERATION', {
                title: 'Timeout (Exclusion Temporaire)',
                target: targetUser.user.tag,
                targetId: targetUser.id,
                executor: interaction.user.tag,
                reason: `${reason} (Durée: ${durationStr})`
            });

        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Erreur lors du timeout.', flags: MessageFlags.Ephemeral });
        }
    }
};