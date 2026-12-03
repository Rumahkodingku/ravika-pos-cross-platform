import * as Crypto from 'expo-crypto';

export interface IdGenerator {
  newId(): string;
}

export const cryptoIdGenerator: IdGenerator = {
  newId: () => Crypto.randomUUID(),
};
