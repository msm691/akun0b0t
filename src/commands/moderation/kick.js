const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Expulse un membre du serveur.')
        .addUserOption(option => 
            option.setName('membre')
                .setDescription('Le membre à expulser')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('raison')
                .setDescription('Raison de l\'expulsion'))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
        
    async execute(interaction) {
        const targetUser = interaction.options.getUser('membre');
        const reason = interaction.options.getString('raison') || 'Aucune raison fournie';
        
        const member = interaction.guild.members.cache.get(targetUser.id);

        if (!member) {
            return interaction.reply({ content: '❌ Ce membre n\'est pas sur le serveur.', ephemeral: true });
        }

        if (!member.kickable) {
            return interaction.reply({ content: '❌ Impossible d\'expulser ce membre.', ephemeral: true });
        }

        if (interaction.member.roles.highest.position <= member.roles.highest.position && interaction.user.id !== interaction.guild.ownerId) {
             return interaction.reply({ content: '❌ Tu ne peux pas expulser quelqu\'un avec un rôle égal ou supérieur au tien.', ephemeral: true });
        }

        try {
            try {
                await member.send(`Tu as été expulsé de **${interaction.guild.name}**\nRaison : ${reason}`);
            } catch (e) {}

            await member.kick(reason);
            await interaction.reply(`👢 **${targetUser.tag}** a été expulsé.\n📝 Raison: ${reason}`);
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Erreur technique lors de l\'expulsion.', ephemeral: true });
        }
    }
};