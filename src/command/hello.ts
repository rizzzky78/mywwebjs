import { Client, type Message } from 'whatsapp-web.js';
import type { Command } from '@/command/interface';

export default {
  name: 'hello',
  description: 'Greets the user',
  execute: async (client: Client, message: Message, args: string[]) => {
    const contact = await message.getContact();
    const name = contact.pushname || contact.name || 'Friend';
    await message.reply(`👋 Hello, ${name}!`);
  }
} satisfies Command

