import { ConfigEntry } from "src/config/types";

export interface ConfigCache {
	get(key: string): Promise<ConfigEntry | null>;
	set(entry: ConfigEntry): Promise<void>;
	mset(entries: ConfigEntry[]): Promise<void>;
	del(key: string): Promise<void>;
	clear(): Promise<void>;
}