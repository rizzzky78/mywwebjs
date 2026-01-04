import type { Message, MessageMedia } from 'whatsapp-web.js';

/**
 * Download media from a WhatsApp message
 * Supports direct media and quoted media messages
 * @param message - The WhatsApp message to extract media from
 * @returns MessageMedia object or null if no media found
 */
export async function downloadMedia(message: Message): Promise<MessageMedia | null> {
  try {
    // Check if message has direct media
    if (message.hasMedia) {
      console.log('Downloading media from direct message...');
      const media = await message.downloadMedia();
      return media;
    }

    // Check if message has quoted message with media
    if (message.hasQuotedMsg) {
      const quotedMsg = await message.getQuotedMessage();
      if (quotedMsg.hasMedia) {
        console.log('Downloading media from quoted message...');
        const media = await quotedMsg.downloadMedia();
        return media;
      }
    }

    console.log('No media found in message or quoted message');
    return null;
  } catch (error) {
    console.error('Error downloading media:', error);
    return null;
  }
}

/**
 * Check if a message has media (direct or quoted)
 * @param message - The WhatsApp message to check
 * @returns True if media is available
 */
export async function hasMediaAvailable(message: Message): Promise<boolean> {
  if (message.hasMedia) {
    return true;
  }

  if (message.hasQuotedMsg) {
    const quotedMsg = await message.getQuotedMessage();
    return quotedMsg.hasMedia;
  }

  return false;
}
