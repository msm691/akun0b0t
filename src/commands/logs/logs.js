const { SlashCommandBuilder, EmbedBuilder, AuditLogEvent, PermissionFlagsBits } = require('discord.js');
const warnSystem = require('../../utils/warnSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('logs')
        .setDescription('Affiche les journaux d\'événements.')
        .addSubcommand(sub => 
            sub.setName('bans')
                .setDescription('Affiche les derniers bannissements (Audit Log).'))
        .addSubcommand(sub => 
            sub.setName('warns')
                .setDescription('Affiche les derniers avertissements du serveur.'))
        .setDefaultMemberPermissions(PermissionFlagsBits.ViewAuditLog),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();

        if (sub === 'bans') {
            try {
                const audits = await interaction.guild.fetchAuditLogs({
                    type: AuditLogEvent.MemberBanAdd,
                    limit: 10,
                });

                const embed = new EmbedBuilder()
                    .setTitle('🔨 Derniers Bannissements')
                    .setColor('#ff0000');

                if (audits.entries.size === 0) {
                    embed.setDescription('Aucun bannissement récent trouvé.');
                } else {
                    audits.entries.forEach(entry => {
                        embed.addFields({
                            name: `${entry.target.tag}`,
                            value: `**Par:** ${entry.executor.tag}\n**Raison:** ${entry.reason || 'Aucune'}\n<t:${Math.floor(entry.createdTimestamp / 1000)}:R>`
                        });
                    });
                }
                await interaction.reply({ embeds: [embed], ephemeral: true });

            } catch (error) {
                console.error(error);
                await interaction.reply({ content: 'Impossible de lire les Audit Logs (Permission manquante ?).', ephemeral: true });
            }
        } 
        else if (sub === 'warns') {
            // Note: Ceci est une implémentation simple. 
            // Pour un vrai système de logs global, il faudrait une table dédiée 'logs' en DB.
            // Ici on itère sur le fichier warnings.json ce qui peut être lourd sur de gros serveurs.
            await interaction.reply({ content: 'Fonctionnalité logs globaux à venir (voir /warnings pour par utilisateur).', ephemeral: true });
        }
    }
};