const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { inspect } = require('util');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('eval')
        .setDescription('Exécute du code JS (DANGER - Owner Only).')
        .addStringOption(option => option.setName('code').setDescription('Le code à exécuter').setRequired(true)),
    
    async execute(interaction) {
        // CORRECTION MULTI-OWNER
        if (!process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id)) {
            return interaction.reply({ content: '⛔ Bot Owner Only.', flags: MessageFlags.Ephemeral });
        }

        const code = interaction.options.getString('code');

        try {
            let evaled = await eval(code);
            if (typeof evaled !== 'string') evaled = inspect(evaled);
            if (evaled.length > 1900) evaled = evaled.slice(0, 1900) + '...';

            await interaction.reply({ content: `\`\`\`js\n${evaled}\n\`\`\``, flags: MessageFlags.Ephemeral });
        } catch (error) {
            await interaction.reply({ content: `\`ERROR\` \`\`\`xl\n${error}\n\`\`\``, flags: MessageFlags.Ephemeral });
        }
    }
};