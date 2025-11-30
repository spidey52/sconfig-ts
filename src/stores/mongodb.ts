import { Collection } from "mongodb";
import { BaseStore } from "../config/base_store";
import { ConfigEntry, ConfigStore } from "../config/types";


export class MongoStore extends BaseStore implements ConfigStore {
	private collection: Collection;

	constructor(collection: Collection) {
		super();
		this.collection = collection;
	}

	async get(key: string): Promise<ConfigEntry | null> {
		const doc = await this.collection.findOne<ConfigEntry>({ key });
		return doc;
	}

	async set(entry: ConfigEntry): Promise<void> {
		await this.collection.updateOne(
			{ key: entry.key, },
			{ $set: { ...entry, timestamp: Date.now(), }, $inc: { version: 1 } },
			{ upsert: true, },
		)

		const latestEntry = await this.get(entry.key);
		this.triggerWatchers(latestEntry);
	}

	async list(prefix?: string): Promise<ConfigEntry[]> {
		const query = prefix ? { key: { $regex: `^${prefix}` } } : {};
		const result = await this.collection.find<ConfigEntry>(query).toArray();
		return result;
	}

}



