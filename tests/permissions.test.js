const assert = require('assert');
const { computeMemberLevel, PERM_LEVELS } = require('../src/utils/permissionManager');

// Mock Data
const mockGuildConfig = {
    adminRoles: ['admin-role'],
    modRoles: ['mod-role'],
    userOverrides: {
        'user-banned': -1,
        'user-vip': 3
    }
};

const mockOwner = {
    id: 'owner-id',
    guild: { ownerId: 'owner-id' },
    roles: { cache: { hasAny: () => false } }
};

const mockAdmin = {
    id: 'admin-id',
    guild: { ownerId: 'owner-id' },
    roles: { cache: { hasAny: (roles) => roles.includes('admin-role') } }
};

const mockMod = {
    id: 'mod-id',
    guild: { ownerId: 'owner-id' },
    roles: { cache: { hasAny: (roles) => roles.includes('mod-role') } }
};

const mockUser = {
    id: 'user-id',
    guild: { ownerId: 'owner-id' },
    roles: { cache: { hasAny: () => false } }
};

const mockOverrideUser = {
    id: 'user-vip',
    guild: { ownerId: 'owner-id' },
    roles: { cache: { hasAny: () => false } }
};

describe('Système de Permissions', () => {
    
    it('doit retourner GUILD_OWNER (4) pour le propriétaire', async () => {
        const level = await computeMemberLevel(mockOwner, mockGuildConfig);
        assert.equal(level, PERM_LEVELS.GUILD_OWNER);
    });

    it('doit retourner ADMIN (3) pour un rôle admin', async () => {
        const level = await computeMemberLevel(mockAdmin, mockGuildConfig);
        assert.equal(level, PERM_LEVELS.ADMIN);
    });

    it('doit retourner MODERATOR (2) pour un rôle mod', async () => {
        const level = await computeMemberLevel(mockMod, mockGuildConfig);
        assert.equal(level, PERM_LEVELS.MODERATOR);
    });

    it('doit retourner EVERYONE (0) pour un utilisateur lambda', async () => {
        const level = await computeMemberLevel(mockUser, mockGuildConfig);
        assert.equal(level, PERM_LEVELS.EVERYONE);
    });

    it('doit respecter les Overrides Utilisateurs (VIP = 3)', async () => {
        const level = await computeMemberLevel(mockOverrideUser, mockGuildConfig);
        assert.equal(level, 3);
    });
});

console.log("Tests chargés. Exécutez avec 'npm test'.");