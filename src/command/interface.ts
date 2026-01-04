import { Client, type Message } from 'whatsapp-web.js';

export type Command = {
  /** The name of the command */
  name: string;
  /** The description of the command */
  description: string;
  /** The execute function of the command */
  execute: (client: Client, message: Message, args: string[]) => Promise<void>;
}
