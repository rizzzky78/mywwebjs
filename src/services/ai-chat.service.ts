import { generateText, type AssistantModelMessage, type ModelMessage, type UserContent, type UserModelMessage } from 'ai';
import { google } from '@ai-sdk/google';
import type { Client, Message, MessageMedia } from 'whatsapp-web.js';
import { RedisService } from '@/services/redis.service';

export class AIChatService {
  private redisService: RedisService;
  private model;

  constructor() {
    // Initialize Redis
    this.redisService = new RedisService();

    // Initialize Google AI model
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      throw new Error('Missing GOOGLE_GENERATIVE_AI_API_KEY in .env');
    }

    // Use gemini-2.5-flash for speed and multimodal support
    this.model = google("gemini-2.5-flash");
  }

  /**
   * Handle incoming message and generate AI response
   */
  async handleMessage(client: Client, message: Message): Promise<void> {
    try {
      const userId = message.from;
      const userMessage = message.body.replace("@17751317950699", "").trim()

      const contentMessage: UserContent = [
        {
          type: "text",
          text: userMessage
        }
      ];

      const newUserMessage: UserModelMessage = {
        role: 'user',
        content: contentMessage
      };

      // Get conversation history
      const history = await this.redisService.getConversationHistory(userId);

      // Check if message has media (for multimodal support)
      if (message.hasMedia) {
        try {
          const media = await message.downloadMedia();
          if (media && this.isImageMedia(media)) {
            // Build multimodal content
            contentMessage.push({
              type: "image",
              image: media.data
            })
          }
        } catch (error) {
          console.error('Error downloading media:', error);
          // Continue without media if download fails
        }
      }


      // Prepare messages array for AI
      const messages: ModelMessage[] = [
        ...history,
        newUserMessage
      ];

      // Generate AI response
      const { text } = await generateText({
        model: this.model,
        messages,
        system: this.getSystemPrompt(),
        tools: {
          google_search: google.tools.googleSearch({}),
        },
      });

      // Create assistant message
      const assistantMessage: AssistantModelMessage = {
        role: 'assistant',
        content: text
      };

      // Save both messages to history (preserving multimodal content)
      await this.redisService.addMessage(userId, newUserMessage);
      await this.redisService.addMessage(userId, assistantMessage);

      // Send response
      await message.reply(text);

    } catch (error) {
      console.error('Error in AI chat:', error);
      await message.reply('Sorry, I encountered an error while processing your message. Please try again.');
    }
  }

  /**
   * Check if media is an image
   */
  private isImageMedia(media: MessageMedia): boolean {
    return media.mimetype.startsWith('image/');
  }

  /**
   * Get system prompt for the AI
   */
  private getSystemPrompt(): string {
    return `You are a helpful WhatsApp bot assistant. You provide friendly, concise, and helpful responses to users.

Key behaviors:
- Be conversational and friendly
- Keep responses concise (suitable for WhatsApp chat)
- If asked about images, analyze them carefully
- Don't repeat what's already been discussed in the conversation
- Help users with their questions to the best of your ability

Current time: ${new Date().toLocaleString()}`;
  }

  /**
   * Clear conversation history for a user
   */
  async clearHistory(userId: string): Promise<void> {
    await this.redisService.clearConversation(userId);
  }
}
