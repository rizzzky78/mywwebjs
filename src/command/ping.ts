import { Client, type Message } from 'whatsapp-web.js';
import type { Command } from '@/command/interface';

export default {
  name: 'ping',
  description: 'Responds with pong!',
  execute: async (client: Client, message: Message, args: string[]) => {
    await message.reply(`🏓 pong!\n\n${JSON.stringify(message, null, 2)}`);
  }
} satisfies Command
