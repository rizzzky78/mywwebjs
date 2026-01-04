import { WhatsAppClient } from '@/client';

const clientInstance = WhatsAppClient.getInstance();

const start = async () => {
  try {
    clientInstance.initialize();
  } catch (error) {
    console.error('Failed to start client:', error);
    process.exit(1);
  }
};

start();

// Graceful Shutdown
const shutdown = async (signal: string) => {
  console.log(`Received ${signal}. Shutting down safely...`);
  try {
    await clientInstance.client.destroy();
    console.log('Client destroyed.');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
