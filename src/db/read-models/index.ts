import type { AsyncReadClient } from './types';

export function toReadClient(client: unknown): AsyncReadClient {
  return client as AsyncReadClient;
}
