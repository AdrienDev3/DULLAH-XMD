'use strict';

const { zokou } = require('../framework/zokou');

// respect: press F to pay respects
zokou(
  {
    nomCom: 'respect',
    aliases: ['f', 'pressf'],
    categorie: 'Fun',
    reaction: '🫡',
  },
  async (dest, zk, commandeOptions) => {
    const {
      ms,
      repondre,
      auteurMessage,
      auteurMsgRepondu,
      msgRepondu,
      mention,
    } = commandeOptions;

    const senderPhone = auteurMessage.split(':')[0].split('@')[0];

    // Resolve target if replying or mentioning
    const target =
      (mention && mention[0]) ||
      auteurMsgRepondu ||
      (ms?.message?.extendedTextMessage?.contextInfo?.participant) ||
      null;

    const respects = [
      '🫡 Respect paid.',
      '🙏 Respect has been paid.',
      '👊 Respect shown.',
      '🤝 Respect acknowledged.',
      '💪 Respect given.',
    ];

    const randomRespect = respects[Math.floor(Math.random() * respects.length)];

    if (target && target !== auteurMessage) {
      const targetPhone = target.split(':')[0].split('@')[0];
      await zk.sendMessage(dest, {
        text: `${randomRespect}\n\n@${senderPhone} pays their respects to @${targetPhone} 🫡`,
        mentions: [auteurMessage, target],
      });
    } else {
      await zk.sendMessage(dest, {
        text: `${randomRespect}\n\n@${senderPhone} presses *F* to pay respects 🫡`,
        mentions: [auteurMessage],
      });
    }
  }
);
