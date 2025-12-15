const { SlashCommandBuilder } = require('discord.js');
const afkSystem = require('../../utils/afkSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('afk')
        .setDescription('Vous met en mode absent.')
        .addStringOption(opt => opt.setName('raison').setDescription('Pourquoi êtes-vous absent ?')),

    async execute(interaction) {
        const reason = interaction.options.getString('raison') || 'Aucune raison';
        afkSystem.setAfk(interaction.user.id, interaction.guildId, reason);
        
        // On met un surnom [AFK] si possible
        if (interaction.member.manageable && !interaction.member.nickname?.startsWith('[AFK]')) {
             try {
                 await interaction.member.setNickname(`[AFK] ${interaction.user.username}`.substring(0, 32));
             } catch(e) {}
        }

        await interaction.reply(`💤 **Je vous ai noté absent.**\nRaison : ${reason}\n*Parlez dans le chat pour retirer l'AFK.*`);
    }
};