import { ConfigEntry } from "./types";
import { Watcher } from "./watcher";

export class BaseStore {
	private watcher: Watcher;

	constructor() {
		this.watcher = new Watcher()
	}

	watch(key: string, callback: (entry: ConfigEntry) => void) {
		this.watcher.watch(key, callback);
	}

	watchAll(callback: (entry: ConfigEntry) => void) {
		this.watcher.watchAll(callback);
	}

	protected triggerWatchers(entry: ConfigEntry | null) {
		this.watcher.trigger(entry);
	}
}