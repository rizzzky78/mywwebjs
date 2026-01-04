# my-wwebjs

A robust WhatsApp bot built with [whatsapp-web.js](https://wwebjs.dev/), [Bun](https://bun.sh), and TypeScript. This project features an advanced AI chat integration using Google Gemini, context-aware memory with Redis, and a hot-reloadable command system.

## 🚀 Features

- **🤖 AI Chat Integration**: Powered by Google's Gemini 2.5 Flash model for fast and multimodal responses (Text & Images).
- **🧠 Context Awareness**: Uses [Upstash Redis](https://upstash.com/) to maintain conversation history for up to 2 hours.
- **📷 Media Handling**: Automatic processing of media messages for multimodal AI analysis.
- **📦 Sticker Maker**: Convert images, videos, and GIFs into WhatsApp stickers with a simple command.
- **🔥 Hot-Reloadable Commands**: Modify command files without restarting the bot.
- **⚡ Built on Bun**: fast all-in-one JavaScript runtime for superior performance.
- **🔒 Type-Safe**: Fully written in TypeScript.

## 🛠️ Prerequisites

- [Bun](https://bun.sh) (v1.0.0 or higher)
- A WhatsApp account (to scan the QR code)
- [Google AI Studio](https://aistudio.google.com/) API Key
- [Upstash Redis](https://upstash.com/) Database

## 📦 Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd my-wwebjs
   ```

2. **Install dependencies**

   ```bash
   bun install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory and add the following keys:

   ```env
   # Google Gemini AI Key
   GOOGLE_GENERATIVE_AI_API_KEY=your_google_ai_key

   # Upstash Redis Configuration
   UPSTASH_REDIS_REST_URL=your_upstash_redis_url
   UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token
   ```

## 🚀 Usage

1. **Start the bot**

   ```bash
   bun run index.ts
   ```

2. **Scan QR Code**
   The bot will generate a QR code in the terminal. Scan it using your WhatsApp app (Linked Devices) to log in.

3. **Session Persistence**
   Authentication state is saved in the `.wwebjs_auth` directory, so you don't need to scan the QR code on every restart.

## 🎮 Commands

The bot supports the following commands (prefix usually handled by the command parser, check implementation):

| Command | Description | Usage |
|---------|-------------|-------|
| `!hello` | Greets the user | `!hello` |
| `!sticker` | Converts media to sticker | Reply to image/video with `!sticker` |
| `!resetai` | Clears your AI conversation history | `!resetai` |
| `!ping` | Checks bot latency | `!ping` |

> **Note**: The AI chat is triggered by mentioning the bot or replying to its messages (depending on logic in `ai-chat.service.ts`).

## 📂 Project Structure

```
my-wwebjs/
├── src/
│   ├── command/          # Command modules (hot-reloadable)
│   ├── services/         # Business logic (AI, Redis, etc.)
│   ├── utils/            # Helper functions
│   ├── client.ts         # Main WhatsApp client wrapper
│   ├── config.ts         # Configuration constants
│   └── index.ts          # Entry point
├── .wwebjs_auth/         # Auth session storage (gitignored)
├── package.json          # Dependencies and metadata
└── tsconfig.json         # TypeScript configuration
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

[MIT](LICENSE)
