const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/db');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('raidmode')
        .setDescription('URGENCE : Active toutes les protections maximales.')
        .addStringOption(option => 
            option.setName('etat')
                .setDescription('ON (Urgence) ou OFF (Retour normale)')
                .setRequired(true)
                .addChoices({ name: 'ON', value: 'on' }, { name: 'OFF', value: 'off' }))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const state = interaction.options.getString('etat');
        const isActive = state === 'on';

        // Raidmode ON : Active Antijoin, Antispam, Antilink, Verification Level High
        // Raidmode OFF : Désactive Antijoin (garde les autres protections actives par sécurité, à configurer manuellement)
        
        if (isActive) {
            await db.updateGuildConfig(interaction.guildId, 'antijoin', true);
            await db.updateGuildConfig(interaction.guildId, 'antispam', true);
            await db.updateGuildConfig(interaction.guildId, 'antilink', true);
            
            try {
                await interaction.guild.setVerificationLevel(4); // VERY_HIGH
                await interaction.guild.disableInvites(true); // Si dispo
            } catch(e) {}

            await interaction.reply(`🚨 **RAIDMODE ACTIVÉ** 🚨\n- Entrées bloquées\n- Antispam Max\n- Antilink Max\n- Verif Level Max`);
        } else {
            await db.updateGuildConfig(interaction.guildId, 'antijoin', false);
            // On ne désactive pas antispam/antilink automatiquement pour éviter les accidents
            
            try {
                await interaction.guild.setVerificationLevel(1); // LOW
            } catch(e) {}

            await interaction.reply(`🟢 **RAIDMODE DÉSACTIVÉ**\nLes entrées sont rouvertes. Vérifiez vos réglages antispam.`);
        }

        await logAction(interaction.guild, 'SECURITY', {
            title: `🚨 RAIDMODE ${state.toUpperCase()}`,
            description: `Déclenché par ${interaction.user.tag}`,
            executor: interaction.user.tag
        });
    }
};