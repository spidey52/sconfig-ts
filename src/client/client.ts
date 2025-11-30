import { Collection } from "mongodb";
import { MemoryConfigCache } from "../cache/memory";
import { ConfigCache, ConfigEntry, ConfigStore } from "../config/types";
import { FileStore } from "../stores/file";
import { MongoStore } from "../stores/mongodb";

type StoreConfigMap = {
	file: {
		file: string;
	};
	postgres: {
		table: string;
	};
	mongodb: {
		collection: Collection;
	};
};

type ConfigClientBase = {
	cache?: "memory";
	ttl?: number;
};

// Generate the discriminated union with no repetition
type ConfigClientOptions = {
	[K in keyof StoreConfigMap]: ConfigClientBase & { store: K; } & StoreConfigMap[K]
}[keyof StoreConfigMap];


export class ConfigClient {
	private store: ConfigStore;
	private cache?: ConfigCache;


	constructor(options: ConfigClientOptions) {

		if (options.cache) {
			this.cache = new MemoryConfigCache(options.ttl);
		}

		if (options.store === "file") {
			this.store = new FileStore(options.file,);
			return;
		}

		if (options.store === "mongodb") {
			this.store = new MongoStore(options.collection);
			return;
		}

		throw new Error(`Store type ${options.store} not implemented yet.`);
	}


	// Add methods to interact with store and cache as needed
	async get(key: string): Promise<ConfigEntry | null> {
		// First check cache
		const cacheEntry = this.cache ? await this.cache.get(key) : null;
		if (cacheEntry) {
			return cacheEntry.value
		}

		// Fallback to store
		const storeEntry = await this.store.get(key);
		if (storeEntry && this.cache) {
			// Update cache
			await this.cache.set(storeEntry);
		}
		return storeEntry;

	}

	async set(key: string, value: any): Promise<void> {
		const entry: ConfigEntry = { key, value, timestamp: Date.now(), version: 1 };
		await this.store.set(entry);
		if (this.cache) {
			await this.cache.set(entry);
		}
	}

	async list(prefix?: string): Promise<ConfigEntry[]> {
		// return this.store.list(prefix);
		const entries = await this.store.list(prefix);
		this.cache && await this.cache.mset(entries);
		return entries;
	}

	watch(key: string, callback: (entry: ConfigEntry) => void): void {
		this.store.watch(key, callback);
	}

	watchAll(callback: (entry: ConfigEntry) => void): void {
		this.store.watchAll(callback);
	}

	watchPrefix(prefix: string, callback: (entry: ConfigEntry) => void): void {
		this.store.watchPrefix(prefix, callback);
	}

	watchMany(keys: string[], callback: (entry: ConfigEntry) => void): void {
		this.store.watchMany(keys, callback);
	}

}