import { ConfigEntry } from "src/config/types";
import { ConfigCache } from "./cache";

export class MemoryConfigCache implements ConfigCache {

	private store: Map<string, ConfigEntry>;
	private timers: Map<string, NodeJS.Timeout>;
	private ttl: number;

	constructor(ttl: number = 60000) {
		this.store = new Map<string, ConfigEntry>();
		this.timers = new Map<string, NodeJS.Timeout>();
		this.ttl = ttl;
	}

	private setTimer(key: string) {
		this.clearTimer(key);

		const timer = setTimeout(() => {
			this.store.delete(key);
			this.timers.delete(key);
		}, this.ttl);

		this.timers.set(key, timer);
	}



	private clearTimer(key: string) {
		if (this.timers.has(key)) {
			clearTimeout(this.timers.get(key)!);
			this.timers.delete(key);
		}
	}




	async get(key: string): Promise<ConfigEntry | null> {
		const entry = this.store.get(key) || null;
		return entry;
	}

	async set(entry: ConfigEntry): Promise<void> {
		this.store.set(entry.key, entry);
		// TODO: Implement TTL logic if needed
	}

	async mset(entries: ConfigEntry[]): Promise<void> {
		for (const entry of entries) {
			this.store.set(entry.key, entry);
		}
	}

	async del(key: string): Promise<void> {
		this.store.delete(key);
	}

	async clear(): Promise<void> {
		this.store.clear();
	}

}