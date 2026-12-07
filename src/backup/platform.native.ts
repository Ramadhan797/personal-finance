import { requireNativeModule } from 'expo';
import { getRandomBytesAsync } from 'expo-crypto';
import { hex } from '../security/pin';
import type { Cipher } from './format';

const native = () =>
  requireNativeModule<{
    pickBackup(limit: number): Promise<string | null>;
    unsealBackup(
      phrase: string,
      salt: string,
      nonce: string,
      header: string,
      data: string,
    ): Promise<string>;
    sealBackup(
      phrase: string,
      salt: string,
      nonce: string,
      header: string,
      data: string,
    ): Promise<string>;
    exportBackup(data: string, epoch: number): Promise<boolean>;
    cancelBackup(): Promise<void>;
  }>('PinKdf');
export const cipher: Cipher = {
  randomHex: async (size) => hex(await getRandomBytesAsync(size)),
  seal: (...args) => native().sealBackup(...args),
};
export async function deliver(data: string, epoch: number, signal: AbortSignal) {
  if (signal.aborted) return false;
  const cancel = () => {
    void native()
      .cancelBackup()
      .catch(() => {});
  };
  signal.addEventListener('abort', cancel);
  try {
    return await native().exportBackup(data, epoch);
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}

export const pickBackup = (limit: number) => native().pickBackup(limit);
export const unseal = (phrase: string, salt: string, nonce: string, header: string, data: string) =>
  native().unsealBackup(phrase, salt, nonce, header, data);
