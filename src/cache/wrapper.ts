// src/cache/cacheStoreWrapper.ts
import { BaseStore } from "src/config/base_store.js";
import type { ConfigCache, ConfigEntry, ConfigStore } from "../config/types.ts";

export class CacheStoreWrapper extends BaseStore implements ConfigStore {

  constructor(
    private store: ConfigStore,
    private cache: ConfigCache,
  ) {
    super();
  }

  async get(key: string): Promise<ConfigEntry | null> {
    let entry = await this.cache.get(key);
    if (entry) return entry;

    entry = await this.store.get(key);
    if (entry) await this.cache.set(entry);
    return entry;
  }

  async set(entry: ConfigEntry): Promise<void> {
    await this.store.set(entry);
    await this.cache.set(entry);
  }

  async list(prefix: string = ""): Promise<ConfigEntry[]> {
    const entries = await this.store.list(prefix);
    await this.cache.mset(entries);
    return entries;
  }
}
