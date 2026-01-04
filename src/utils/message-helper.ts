import type { Message, Chat } from 'whatsapp-web.js';

export class MessageHelper {
  /**
   * Check if message is from a private chat (not a group)
   */
  static async isPrivateMessage(message: Message): Promise<boolean> {
    const chat = await message.getChat();
    return !chat.isGroup;
  }

  /**
   * Check if the bot is mentioned in a group message
   * Uses WhatsApp's mention detection
   */
  static async isBotMentioned(message: Message, botNumber: string) {
    try {
      const chat = await message.getChat();

      // Only check mentions in group chats
      if (!chat.isGroup) {
        return false;
      }

      // Check if message has mentions
      const mentions = message.body.includes("@17751317950699")
      if (!mentions) {
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error checking bot mention:', error);
      return false;
    }
  }

  /**
   * Check if message should trigger AI chat
   * Triggers when:
   * 1. Private message (not from group)
   * 2. Group message where bot is mentioned
   */
  static async shouldTriggerAI(message: Message, botNumber: string): Promise<boolean> {
    // Check if private message
    const isPrivate = await MessageHelper.isPrivateMessage(message);
    if (isPrivate) {
      return true;
    }

    // Check if bot mentioned in group
    const mentioned = await MessageHelper.isBotMentioned(message, botNumber);
    return mentioned;
  }

  /**
   * Get user ID from message (for conversation history)
   */
  static getUserId(message: Message): string {
    return message.from;
  }
}
