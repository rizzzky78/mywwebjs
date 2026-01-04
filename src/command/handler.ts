import { Client, type Message } from 'whatsapp-web.js';
import { CommandLoader } from '@/command/loader';
import { AIChatService } from '@/services/ai-chat.service';
import { MessageHelper } from '@/utils/message-helper';

export class CommandHandler {
  private loader: CommandLoader;
  private aiChatService: AIChatService;

  constructor() {
    this.loader = new CommandLoader();
    this.aiChatService = new AIChatService();
  }

  /**
   * Initialize the command system
   */
  async initialize(): Promise<void> {
    await this.loader.loadCommands();
    await this.loader.watchCommands();
  }

  /**
   * Handle incoming messages
   */
  async handle(client: Client, message: Message): Promise<void> {
    const args = message.body.trim().split(/ +/);
    const commandName = args.shift()?.toLowerCase();


    if (!commandName) return;

    const command = this.loader.getCommand(commandName);



    if (command) {
      try {
        await command.execute(client, message, args);
      } catch (error) {
        console.error(`Error executing command ${commandName}:`, error);
        await message.reply('An error occurred while executing the command.');
      }
    } else {
      // No command found - check if we should trigger AI chat
      try {
        const botNumber = client.info.wid.user;
        const shouldTrigger = await MessageHelper.shouldTriggerAI(message, botNumber);

        if (shouldTrigger) {
          await message.react("👍")
          // Trigger AI chat
          await this.aiChatService.handleMessage(client, message);
        }
        // If not triggered, silently ignore (don't respond)
      } catch (error) {
        console.error('Error in AI chat fallback:', error);
        // Silently fail - don't send error message to user
      }
    }
  }

  /**
   * Stop watching for file changes
   */
  destroy(): void {
    this.loader.stopWatching();
  }
}
