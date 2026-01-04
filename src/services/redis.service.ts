import { Redis } from '@upstash/redis';
import type { ModelMessage } from 'ai';

interface StoredMessage {
  message: ModelMessage;
  timestamp: number;
}

export class RedisService {
  private redis: Redis;
  private readonly MESSAGE_TTL = 7200; // 2 hours in seconds

  constructor() {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) {
      throw new Error('Missing Redis configuration. Please set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in .env');
    }

    this.redis = new Redis({
      url,
      token
    });
  }

  /**
   * Get conversation history for a user
   */
  async getConversationHistory(userId: string): Promise<ModelMessage[]> {
    try {
      const key = this.getConversationKey(userId);
      const storedMessages = await this.redis.get<StoredMessage[]>(key);

      if (!storedMessages || !Array.isArray(storedMessages)) {
        return [];
      }

      // Filter out messages older than 2 hours (just in case TTL hasn't kicked in)
      const now = Date.now();
      const validMessages = storedMessages.filter(msg => {
        return (now - msg.timestamp) < (this.MESSAGE_TTL * 1000);
      });

      // Return just the messages (without timestamps)
      return validMessages.map(msg => msg.message);
    } catch (error) {
      console.error('Error fetching conversation history:', error);
      return [];
    }
  }

  /**
   * Add a message to conversation history
   * Stores the full ModelMessage including multimodal content
   */
  async addMessage(userId: string, message: ModelMessage): Promise<void> {
    try {
      const key = this.getConversationKey(userId);

      // Get existing messages
      const existing = await this.redis.get<StoredMessage[]>(key) || [];

      // Add new message with timestamp
      const storedMessage: StoredMessage = {
        message,
        timestamp: Date.now()
      };

      const updated = Array.isArray(existing) ? [...existing, storedMessage] : [storedMessage];

      // Save with TTL
      await this.redis.setex(key, this.MESSAGE_TTL, updated);
    } catch (error) {
      console.error('Error saving message to history:', error);
      // Don't throw - conversation can continue without history
    }
  }

  /**
   * Clear conversation history for a user
   */
  async clearConversation(userId: string): Promise<void> {
    try {
      const key = this.getConversationKey(userId);
      await this.redis.del(key);
    } catch (error) {
      console.error('Error clearing conversation:', error);
    }
  }

  /**
   * Generate Redis key for user conversation
   */
  private getConversationKey(userId: string): string {
    return `whatsapp:conversation:${userId}`;
  }
}
