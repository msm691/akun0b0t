const crashtest = require("../commands/owner/crashtest");

module.exports = {
    // Définition des niveaux de permission (Ne pas modifier l'ordre)
    PERM_LEVELS: {
        EVERYONE: 0,      // Tout le monde
        TRUSTED: 1,       // Membres de confiance (bypass filtres légers)
        MODERATOR: 2,     // Modérateurs (Kick, Mute, Warn)
        ADMIN: 3,         // Administrateurs (Ban, Config simple)
        GUILD_OWNER: 4,   // Propriétaire du serveur (Config critique)
        BOT_OWNER: 5      // Toi (Maintenance, Debug, Status)
    },

    // Niveau requis par défaut pour chaque commande
    // Si une commande n'est pas listée ici, elle sera accessible au niveau 0 par défaut.
    DEFAULT_COMMAND_LEVELS: {
        // --- Modération ---
        ban: 3,
        unban: 3,
        kick: 2,
        mute: 2,
        unmute: 2,
        warn: 2,
        warnings: 1,
        clearwarn: 2,
        clear: 2,
        quarantine: 3,

        // --- Sécurité ---
        lock: 2,
        unlock: 2,
        slowmode: 1,
        antispam: 3,
        antilink: 2,
        antimention: 2,
        antiswear: 2,
        inviteblock: 2,
        
        // --- Urgence & Anti-Raid ---
        antiraid: 4,
        antijoin: 4,
        botblock: 4,
        raidmode: 4,

        // --- Administration & Setup ---
        setup: 4,
        setlogs: 4,
        setmod: 4,
        setadmin: 4,
        setmuterole: 4,
        setwelcome: 1, // ou 3 selon préférence
        setgoodbye: 1,
        perm: 4,
        exportconfig: 4,

        // --- Logs ---
        logs: 1,

        // --- Informations ---
        userinfo: 0,
        serverinfo: 0,
        roleinfo: 1,
        avatar: 0,
        ping: 0,
        help: 0,
        stats: 0,
        support: 0,

        // --- Bot Owner (Toi uniquement) ---
        shutdown: 5,
        eval: 5,
        restart: 5,
        healthcheck: 5,
        activity: 5,
        server: 5,
        
        // --- Commandes Premium ---
        massrole: 4,  // Guild Owner
        alladmin: 4,  // Guild Owner
        allbot: 4,    // Guild Owner
        boosters: 4,  // Guild Owner
        snipe: 0,      // Tout le monde (mais restreint aux Premium via premiumOnly)

        renew: 3,     // Admin
        moveall: 2,   // Modérateur+ (avec droits voix)
        emoji: 2,     // Modérateur+
        say: 3,       // Admin (pour éviter les abus)
        giveaway: 3,   // Admin
        ticket: 2,

        poll: 3,
        embed: 3,
        afk: 0,
        link: 0,
        serverstats: 4,
        crashtest: 5,
        addrole: 3,
        delrole: 3,
        derank: 3,
        ia: 0,
        invites: 0,            // Public
        'clear-invites': 3,    // Admin (Note les guillemets car il y a un tiret)
        backup: 4,
        perminfo: 4,
        timeout: 2,
        rolemenu: 3,   // Admin (car ça donne des rôles)
        tempvoice: 4,  // Owner (car ça configure des salons)
        dm: 3,           // Admin
        maintenance: 5,  // Bot Owner
        rank: 0,
        leaderboard: 0,
        rolereward: 3, // Admin
        'eco-admin': 3, // Admin
        money: 0,       // Tout le monde
        gamble: 0,
        shopsetup: 3, // Admin
        shop: 0,      // Tout le monde
        blackjack: 0, // Tout le monde
        team: 0,
        soutien: 3,
        profile: 0,
    }
};