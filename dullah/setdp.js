'use strict';

const { zokou } = require('../framework/zokou');
const { getBuffer } = require('../framework/mesfonctions');

// setdp: set the bot's profile picture
zokou(
  {
    nomCom: 'setdp',
    aliases: ['setpp', 'setprofilepic'],
    categorie: 'Owner',
    reaction: '🖼️',
  },
  async (dest, zk, commandeOptions) => {
    const {
      ms,
      repondre,
      superUser,
      msgRepondu,
      auteurMessage,
    } = commandeOptions;

    if (!superUser) return repondre('❌ Only the bot owner can use this command.');

    // Determine image source: quoted image or attached image
    const msgType = ms?.message
      ? Object.keys(ms.message)[0]
      : null;

    const isImage =
      msgType === 'imageMessage' ||
      (msgType === 'extendedTextMessage' &&
        ms.message.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage);

    if (!isImage) {
      return repondre('⚠️ Please send or reply to an image to set it as the bot profile picture.');
    }

    try {
      let imageBuffer;

      if (msgType === 'imageMessage') {
        imageBuffer = await zk.downloadMediaMessage(ms);
      } else {
        // Quoted image
        const quotedMsg = ms.message.extendedTextMessage.contextInfo.quotedMessage;
        const fakeMs = {
          key: ms.key,
          message: quotedMsg,
        };
        imageBuffer = await zk.downloadMediaMessage(fakeMs);
      }

      await zk.updateProfilePicture(zk.user.id, imageBuffer);
      repondre('✅ Bot profile picture updated successfully!');
    } catch (err) {
      console.error('[SETDP ERROR]', err);
      repondre('❌ Failed to update profile picture: ' + err.message);
    }
  }
);
