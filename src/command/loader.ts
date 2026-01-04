import { readdir, watch } from 'fs/promises';
import { join } from 'path';
import type { Command } from '@/command/interface';

export class CommandLoader {
  private commands: Map<string, Command> = new Map();
  private commandDir: string;
  private watchers: Map<string, AbortController> = new Map();

  constructor(commandDir: string = join(__dirname, '.')) {
    this.commandDir = commandDir;
  }

  /**
   * Load all command modules from the command directory
   */
  async loadCommands(): Promise<void> {
    try {
      const files = await readdir(this.commandDir);

      // Filter for .ts files, excluding interface, loader, and handler
      const commandFiles = files.filter(file =>
        file.endsWith('.ts') &&
        !['interface.ts', 'loader.ts', 'handler.ts'].includes(file)
      );

      console.log(`Loading ${commandFiles.length} command(s)...`);

      for (const file of commandFiles) {
        await this.loadCommand(file);
      }

      console.log(`✓ Loaded ${this.commands.size} command(s)`);
    } catch (error) {
      console.error('Error loading commands:', error);
    }
  }

  /**
   * Load a single command module
   */
  private async loadCommand(filename: string): Promise<void> {
    try {
      const commandPath = join(this.commandDir, filename);
      const commandName = filename.replace('.ts', '');

      // Clear module cache for hot-reload
      delete require.cache[require.resolve(commandPath)];

      // Dynamic import
      const commandModule = await import(commandPath);
      const command: Command = commandModule.default;

      if (!command || !command.name || !command.execute) {
        console.warn(`⚠ Invalid command module: ${filename}`);
        return;
      }

      this.commands.set(command.name, command);
      console.log(`  → ${command.name}: ${command.description}`);
    } catch (error) {
      console.error(`Error loading command ${filename}:`, error);
    }
  }

  /**
   * Start watching for file changes
   */
  async watchCommands(): Promise<void> {
    console.log('👀 Watching for command changes...');

    try {
      const files = await readdir(this.commandDir);
      const commandFiles = files.filter(file =>
        file.endsWith('.ts') &&
        !['interface.ts', 'loader.ts', 'handler.ts'].includes(file)
      );

      for (const file of commandFiles) {
        this.watchFile(file);
      }
    } catch (error) {
      console.error('Error setting up file watchers:', error);
    }
  }

  /**
   * Watch a single file for changes
   */
  private async watchFile(filename: string): Promise<void> {
    const filePath = join(this.commandDir, filename);
    const controller = new AbortController();
    const { signal } = controller;

    this.watchers.set(filename, controller);

    try {
      const watcher = watch(filePath, { signal });

      for await (const event of watcher) {
        if (event.eventType === 'change') {
          console.log(`\n🔄 Detected change in ${filename}, reloading...`);
          await this.loadCommand(filename);
          console.log(`✓ Reloaded ${filename}\n`);
        }
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error(`Error watching ${filename}:`, error);
      }
    }
  }

  /**
   * Get a command by name
   */
  getCommand(name: string): Command | undefined {
    return this.commands.get(name);
  }

  /**
   * Get all registered commands
   */
  getAllCommands(): Map<string, Command> {
    return this.commands;
  }

  /**
   * Stop all file watchers
   */
  stopWatching(): void {
    for (const controller of this.watchers.values()) {
      controller.abort();
    }
    this.watchers.clear();
    console.log('Stopped watching commands');
  }
}
