import { Client, LocalAuth, type Message } from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import { CONFIG } from '@/config';
import { CommandHandler } from '@/command/handler';

export class WhatsAppClient {
  private static instance: WhatsAppClient;
  public client: Client;

  private constructor() {
    console.log('Initializing WhatsApp Client...');
    this.client = new Client({
      authStrategy: new LocalAuth({
        dataPath: CONFIG.SESSION_PATH
      }),
      puppeteer: {
        args: CONFIG.PUPPETEER_ARGS,
        headless: true // Force headless
      }
    });

    this.initializeEvents();
  }

  public static getInstance(): WhatsAppClient {
    if (!WhatsAppClient.instance) {
      WhatsAppClient.instance = new WhatsAppClient();
    }
    return WhatsAppClient.instance;
  }

  private initializeEvents(): void {
    this.client.on('qr', (qr: string) => {
      console.log('QR RECEIVED', qr);
      qrcode.generate(qr, { small: true });
    });

    this.client.on('ready', () => {
      console.log('Client is ready!');
    });

    this.client.on('authenticated', () => {
      console.log('AUTHENTICATED');
    });

    this.client.on('auth_failure', (msg: string) => {
      console.error('AUTHENTICATION FAILURE', msg);
    });

    this.client.on('disconnected', (reason: string) => {
      console.log('Client was logged out', reason);
    });

    // Initialize Command Handler (async)
    const commandHandler = new CommandHandler();
    commandHandler.initialize().then(() => {
      console.log('Command system initialized');
    }).catch(err => {
      console.error('Failed to initialize command system:', err);
    });

    this.client.on('message', (msg) => {
      console.log('MESSAGE RECEIVED', JSON.stringify(msg, null, 2));
      commandHandler.handle(this.client, msg);
    });
  }

  public initialize(): void {
    this.client.initialize().catch(err => {
      console.error('Failed to initialize client:', err);
    });
  }
}
