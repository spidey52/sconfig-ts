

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
	watchAll(callback: (entry: ConfigEntry) => void): void;
}

export interface ConfigCache {
	get(key: string): Promise<ConfigEntry | null>;
	set(entry: ConfigEntry): Promise<void>;
	mset(entries: ConfigEntry[]): Promise<void>;
}

