'use strict';

const { zokou } = require('../framework/zokou');
const { balance, addMoney, withdraw } = require('../lib/economy');

// transfer: send coins from your wallet to another user
zokou(
  {
    nomCom: 'transfer',
    aliases: ['send', 'pay'],
    categorie: 'Economy',
    reaction: '💸',
  },
  async (dest, zk, commandeOptions) => {
    const {
      ms,
      repondre,
      auteurMessage,
      auteurMsgRepondu,
      msgRepondu,
      arg,
      mention,
    } = commandeOptions;

    // Resolve target: mentioned user or replied-to user
    const target =
      (mention && mention[0]) ||
      auteurMsgRepondu ||
      (ms?.message?.extendedTextMessage?.contextInfo?.participant) ||
      null;

    if (!target) {
      return repondre('⚠️ Please @mention or reply to the user you want to transfer coins to.\nUsage: `.transfer @user <amount>`');
    }

    if (target === auteurMessage) {
      return repondre('❌ You cannot transfer coins to yourself.');
    }

    // Parse amount from args
    const amountStr = (arg || []).find(a => !isNaN(a) && Number(a) > 0);
    const amount = amountStr ? parseInt(amountStr, 10) : 0;

    if (!amount || amount <= 0) {
      return repondre('⚠️ Please specify a valid amount.\nUsage: `.transfer @user <amount>`');
    }

    try {
      const senderData = await balance(auteurMessage);

      if (senderData.wallet < amount) {
        return repondre(`❌ Insufficient funds. Your wallet: *${senderData.wallet}* coins.`);
      }

      // Deduct from sender
      await withdraw(auteurMessage, amount);
      // Add to recipient
      await addMoney(target, amount);

      const senderPhone = auteurMessage.split(':')[0].split('@')[0];
      const targetPhone = target.split(':')[0].split('@')[0];

      await zk.sendMessage(dest, {
        text: `💸 Transfer successful!\n\n👤 From: @${senderPhone}\n👤 To: @${targetPhone}\n💰 Amount: *${amount}* coins`,
        mentions: [auteurMessage, target],
      });
    } catch (err) {
      console.error('[TRANSFER ERROR]', err);
      repondre('❌ Transfer failed: ' + err.message);
    }
  }
);
