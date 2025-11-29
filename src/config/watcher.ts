// src/config/Watcher.ts

import { ConfigEntry } from "./types";

type Callback = (entry: ConfigEntry) => void;

export class Watcher {
  private callbacks: Record<string, Callback[]> = {};
  private prefixes: Record<string, Callback[]> = {};
  private globalWatch: Callback[] = [];

  constructor() { }

  // Watch single key
  watch(key: string, cb: Callback) {
    if (!this.callbacks[key]) {
      this.callbacks[key] = [];
    }
    this.callbacks[key].push(cb);
  }

  // Watch many keys
  watchMany(keys: string[], cb: Callback) {
    for (const k of keys) {
      if (!this.callbacks[k]) {
        this.callbacks[k] = [];
      }
      this.callbacks[k].push(cb);
    }
  }

  // Watch prefix
  watchPrefix(prefix: string, cb: Callback) {
    if (!this.prefixes[prefix]) {
      this.prefixes[prefix] = [];
    }
    this.prefixes[prefix].push(cb);
  }

  // Watch ALL keys
  watchAll(cb: Callback) {
    this.globalWatch.push(cb);
  }

  // Trigger watchers
  trigger(entry: ConfigEntry | null) {
    if (!entry) return;

    const key = entry.key;

    // Exact key watchers
    const exactCallbacks = [...(this.callbacks[key] ?? [])];

    // Prefix watchers
    const prefixCallbacks: Callback[] = [];
    for (const prefix in this.prefixes) {
      if (key.startsWith(prefix)) {
        prefixCallbacks.push(...this.prefixes[prefix]);
      }
    }

    // Global watchers
    const globalCallbacks = [...this.globalWatch];

    // Call safely (like safeInvoke in Go)
    for (const cb of exactCallbacks) {
      this.safeInvoke(cb, entry);
    }
    for (const cb of prefixCallbacks) {
      this.safeInvoke(cb, entry);
    }
    for (const cb of globalCallbacks) {
      this.safeInvoke(cb, entry);
    }
  }

  // prevents callback errors from crashing system
  private safeInvoke(cb: Callback, entry: ConfigEntry) {
    try {
      // async to mimic Go's 'go routine'
      setTimeout(() => cb(entry), 0);
    } catch {
      // ignore error like recover()
    }
  }
}
