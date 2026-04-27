'use strict';

const { zokou } = require('../framework/zokou');

// Mute group: only admins can send messages
zokou(
  {
    nomCom: 'muteadmin',
    aliases: ['mute'],
    categorie: 'Group',
    reaction: '🔇',
  },
  async (dest, zk, commandeOptions) => {
    const {
      repondre,
      verifGroupe,
      verifAdmin,
      superUser,
      infosGroupe,
    } = commandeOptions;

    if (!verifGroupe) return repondre('❌ This command only works in groups.');
    if (!verifAdmin && !superUser) return repondre('❌ Only admins can use this command.');

    const participants = infosGroupe?.participants || [];
    const botPhone = (zk.user?.id || '').split(':')[0].split('@')[0];
    const isBotAdmin = participants.some(p => {
      const pPhone = (p.id || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '');
      return pPhone === botPhone && botPhone !== '' && p.admin;
    });

    if (!isBotAdmin) return repondre('❌ Bot must be an admin to mute the group.');

    try {
      await zk.groupSettingUpdate(dest, 'announcement');
      repondre('🔇 Group muted. Only admins can send messages now.');
    } catch (err) {
      console.error('[MUTEADMIN ERROR]', err);
      repondre('❌ Failed to mute group: ' + err.message);
    }
  }
);

// Unmute group: all members can send messages
zokou(
  {
    nomCom: 'unmuteadmin',
    aliases: ['unmute'],
    categorie: 'Group',
    reaction: '🔊',
  },
  async (dest, zk, commandeOptions) => {
    const {
      repondre,
      verifGroupe,
      verifAdmin,
      superUser,
      infosGroupe,
    } = commandeOptions;

    if (!verifGroupe) return repondre('❌ This command only works in groups.');
    if (!verifAdmin && !superUser) return repondre('❌ Only admins can use this command.');

    const participants = infosGroupe?.participants || [];
    const botPhone = (zk.user?.id || '').split(':')[0].split('@')[0];
    const isBotAdmin = participants.some(p => {
      const pPhone = (p.id || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '');
      return pPhone === botPhone && botPhone !== '' && p.admin;
    });

    if (!isBotAdmin) return repondre('❌ Bot must be an admin to unmute the group.');

    try {
      await zk.groupSettingUpdate(dest, 'not_announcement');
      repondre('🔊 Group unmuted. All members can send messages now.');
    } catch (err) {
      console.error('[UNMUTEADMIN ERROR]', err);
      repondre('❌ Failed to unmute group: ' + err.message);
    }
  }
);
