// src/api/configHandler.ts
import { ConfigEntry, ConfigStore } from "../config/types";

export interface HttpRequest<
  TBody = unknown,
  TQuery extends Record<string, string> = Record<string, string>,
  TParams extends Record<string, string> = Record<string, string>,
> {
  method: string;
  url: string;
  headers: Record<string, string | string[]>;
  body?: TBody;
  query?: TQuery;
  params?: TParams;
}

export interface HttpResponse<T = unknown> {
  status(code: number): HttpResponse<T>;
  json(data: T): void;
  end(data?: T): void;
}

//
// Generic handler type
//
export type RequestHandler<
  ReqBody = unknown,
  ResBody = unknown,
  ReqQuery extends Record<string, string> = Record<string, string>,
  ReqParams extends Record<string, string> = Record<string, string>,
> = (
  req: HttpRequest<ReqBody, ReqQuery, ReqParams>,
  res: HttpResponse<ResBody>,
) => void | Promise<void>;

//
// Factory to create handlers for ConfigStore
//
export function createConfigHandlers(store: ConfigStore) {
  //
  // GET /config/:key
  //
  const getConfig: RequestHandler<
    unknown, // request body
    ConfigEntry | { error: string }, // response
    Record<string, string>, // query
    { key: string } // params
  > = async (req, res) => {
    const key = req.params?.key;
    if (!key) {
      return res.status(400).json({ error: "Missing key" });
    }

    const entry = await store.get(key);
    if (!entry) {
      return res.status(404).json({ error: "Config not found" });
    }

    res.json(entry);
  };

  //
  // POST /config
  //
  const setConfig: RequestHandler<
    ConfigEntry, // request body
    { success: boolean } | { error: string }
  > = async (req, res) => {
    const entry = req.body;

    if (!entry || !entry.key) {
      return res.status(400).json({ error: "Invalid entry" });
    }

    await store.set(entry);
    res.json({ success: true });
  };

  //
  // GET /config/list?prefix=foo
  //
  const listConfig: RequestHandler<
    unknown, // body
    ConfigEntry[], // response
    { prefix?: string } // query
  > = async (req, res) => {
    const prefix = req.query?.prefix;
    const entries = await store.list(prefix);
    res.json(entries);
  };

  return { getConfig, setConfig, listConfig };
}
