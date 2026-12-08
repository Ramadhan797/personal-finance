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
    exportPdf(data: string, epoch: number): Promise<boolean>;
    exportCsv(data: string, epoch: number): Promise<boolean>;
    exportBackup(data: string, epoch: number): Promise<boolean>;
    cancelBackup(): Promise<void>;
  }>('PinKdf');
export const cipher: Cipher = {
  randomHex: async (size) => hex(await getRandomBytesAsync(size)),
  seal: (...args) => native().sealBackup(...args),
};
export const deliver = (data: string, epoch: number, signal: AbortSignal) =>
  share('exportBackup', data, epoch, signal);
export const deliverCsv = (data: string, epoch: number, signal: AbortSignal) =>
  share('exportCsv', data, epoch, signal);
export const deliverPdf = (data: string, epoch: number, signal: AbortSignal) =>
  share('exportPdf', data, epoch, signal);
async function share(
  method: 'exportBackup' | 'exportCsv' | 'exportPdf',
  data: string,
  epoch: number,
  signal: AbortSignal,
) {
  if (signal.aborted) return false;
  const cancel = () => {
    void native()
      .cancelBackup()
      .catch(() => {});
  };
  signal.addEventListener('abort', cancel);
  try {
    return await native()[method](data, epoch);
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}

export const pickBackup = (limit: number) => native().pickBackup(limit);
export const unseal = (phrase: string, salt: string, nonce: string, header: string, data: string) =>
  native().unsealBackup(phrase, salt, nonce, header, data);
