'use strict';

const { zokou } = require('../framework/zokou');

// whosaid: reveals who sent a quoted/replied-to message
zokou(
  {
    nomCom: 'whosaid',
    aliases: ['quotedby', 'sender'],
    categorie: 'General',
    reaction: '🔍',
  },
  async (dest, zk, commandeOptions) => {
    const {
      ms,
      repondre,
      auteurMsgRepondu,
      msgRepondu,
    } = commandeOptions;

    // Must be a reply to another message
    const contextInfo =
      ms?.message?.extendedTextMessage?.contextInfo ||
      ms?.message?.imageMessage?.contextInfo ||
      ms?.message?.videoMessage?.contextInfo ||
      ms?.message?.stickerMessage?.contextInfo ||
      ms?.contextInfo ||
      null;

    const quotedParticipant =
      contextInfo?.participant ||
      contextInfo?.remoteJid ||
      auteurMsgRepondu ||
      null;

    if (!quotedParticipant) {
      return repondre('⚠️ Please reply to a message to find out who sent it.');
    }

    const phone = quotedParticipant.split(':')[0].split('@')[0];
    const isGroup = dest.endsWith('@g.us');

    let displayName = `+${phone}`;
    if (isGroup) {
      try {
        const groupMeta = await zk.groupMetadata(dest);
        const member = groupMeta.participants.find(p => {
          const pPhone = p.id.split(':')[0].split('@')[0].replace(/[^0-9]/g, '');
          return pPhone === phone || p.id === quotedParticipant;
        });
        if (member?.name) displayName = member.name;
      } catch (_) {}
    }

    repondre(`🔍 That message was sent by:\n📱 *${displayName}*\n🆔 \`${quotedParticipant}\``);
  }
);
