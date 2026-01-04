import { Client, type Message, MessageMedia } from 'whatsapp-web.js';
import type { Command } from '@/command/interface';
import { downloadMedia, hasMediaAvailable } from '@/utils/media';
import { stickerService, StickerFormat } from '@/utils/sticker';

export default {
  name: 'sticker',
  description: 'Create a sticker from an image or video (reply to media or send with caption)',
  execute: async (client: Client, message: Message, args: string[]) => {
    try {
      // Check if media is available
      const mediaAvailable = await hasMediaAvailable(message);
      if (!mediaAvailable) {
        await message.reply('❌ Please send an image/video or reply to a media message with "sticker"');
        return;
      }

      // Download the media
      const media = await downloadMedia(message);
      if (!media) {
        await message.reply('❌ Failed to download media. Please try again.');
        return;
      }

      // Validate media type (images and videos only)
      if (!media.mimetype.startsWith('image/') && !media.mimetype.startsWith('video/')) {
        await message.reply('❌ Only images and videos are supported for stickers.');
        return;
      }

      // Parse sticker format from args
      const formatArg = args[0]?.toLowerCase();
      let format: StickerFormat | undefined;

      if (formatArg === 'circle') {
        format = StickerFormat.CIRCLE;
      } else if (formatArg === 'rounded') {
        format = StickerFormat.ROUNDED;
      } else if (formatArg === 'cropped') {
        format = StickerFormat.CROPPED;
      }

      // Get sender name for sticker pack
      const senderName = (message as any)._data.notifyName || 'WhatsApp User';

      // Send "processing" message
      await message.react("👍")

      // Create sticker
      const mediaBuffer = Buffer.from(media.data, 'base64');
      const stickerBuffer = await stickerService.create(mediaBuffer, {
        senderName,
        format
      });

      // Send sticker
      const stickerMedia = new MessageMedia('image/webp', stickerBuffer.toString('base64'), 'sticker.webp');
      await client.sendMessage(message.from, stickerMedia, {
        sendMediaAsSticker: true,
      });

    } catch (error) {
      console.error('Error creating sticker:', error);
      await message.reply('❌ An error occurred while creating the sticker. Please try again.');
    }
  }
} satisfies Command;
