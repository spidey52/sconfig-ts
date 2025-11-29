// src/stores/fileStore.ts
import { promises as fs } from "fs";
import path from "path";
import { BaseStore } from "src/config/base_store";
import { ConfigEntry, ConfigStore } from "src/config/types";

export class FileStore extends BaseStore implements ConfigStore {
  private filePath: string;
  private data: Record<string, ConfigEntry> = {};

  constructor(fileName: string) {
    super();
    this.filePath = path.resolve(fileName);
    this.load();
  }
  private async load() {
    try {
      const content = await fs.readFile(this.filePath, "utf-8");
      this.data = JSON.parse(content);
    } catch {
      this.data = {};
    }
  }

  private async persist() {
    await fs.writeFile(
      this.filePath,
      JSON.stringify(this.data, null, 2),
      "utf-8",
    );
  }

  async get(key: string): Promise<ConfigEntry | null> {
    return this.data[key] || null;
  }

  async set(entry: ConfigEntry): Promise<void> {
    entry.timestamp = Date.now();
    entry.version = (this.data[entry.key]?.version || 0) + 1;
    this.data[entry.key] = entry;
    await this.persist();

    this.triggerWatchers(entry);
  }

  async list(prefix: string = ""): Promise<ConfigEntry[]> {
    return Object.values(this.data).filter((e) => e.key.startsWith(prefix));
  }


}
