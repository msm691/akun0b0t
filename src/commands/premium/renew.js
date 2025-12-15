const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('renew')
        .setDescription('Recrée le salon à neuf (Nuke) - Premium.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        const channel = interaction.channel;

        // Sécurité : On demande confirmation rapide
        if (!channel.isTextBased() || channel.isThread()) {
            return interaction.reply({ content: '❌ Commande impossible dans ce type de salon.', ephemeral: true });
        }

        try {
            const newChannel = await channel.clone({
                position: channel.position
            });

            await channel.delete('Renew command executed');
            
            await newChannel.send('https://media.giphy.com/media/XUFPGR4J9i6aa90X5W/giphy.gif');
            await newChannel.send(`💣 **Salon nuked par <@${interaction.user.id}>** !`);

        } catch (error) {
            console.error(error);
            // Si le channel est supprimé, on ne peut pas répondre, donc on log juste.
        }
    }
};