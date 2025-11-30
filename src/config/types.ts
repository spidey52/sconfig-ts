

export interface ConfigEntry {
	key: string;
	value: any;
	timestamp: number;
	version: number;
}


export interface ConfigStore {
	get(key: string): Promise<ConfigEntry | null>;
	set(entry: ConfigEntry): Promise<void>;
	list(prefix?: string): Promise<ConfigEntry[]>;
	watch(key: string, callback: (entry: ConfigEntry) => void): void;
	watchPrefix(prefix: string, callback: (entry: ConfigEntry) => void): void;
	watchMany(keys: string[], callback: (entry: ConfigEntry) => void): void;
	watchAll(callback: (entry: ConfigEntry) => void): void;
}


export interface ConfigCache {
	get(key: string): Promise<ConfigEntry | null>;
	set(entry: ConfigEntry): Promise<void>;
	mget(keys: string[]): Promise<Record<string, ConfigEntry>>;
	mset(entries: ConfigEntry[]): Promise<void>;
	del(key: string): Promise<void>;
	clear(): Promise<void>;
}