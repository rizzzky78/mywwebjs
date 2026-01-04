import { Client, type Message } from 'whatsapp-web.js';
import type { Command } from '@/command/interface';
import { AIChatService } from '@/services/ai-chat.service';

const aiChatService = new AIChatService();

export default {
  name: 'resetai',
  description: 'Reset your AI conversation history',
  execute: async (client: Client, message: Message, args: string[]) => {
    try {
      const userId = message.from;

      // Clear the conversation history
      await aiChatService.clearHistory(userId);

      // Confirm to user
      await message.reply('✅ Your AI conversation history has been reset. Starting fresh!');
    } catch (error) {
      console.error('Error resetting conversation:', error);
      await message.reply('❌ Failed to reset conversation. Please try again.');
    }
  }
} satisfies Command
