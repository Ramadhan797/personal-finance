import { requireNativeModule } from 'expo';
import * as Store from 'expo-secure-store';
import * as Local from 'expo-local-authentication';
import { minutes } from './session';
import { PinError } from './pin';

const opts = {
  keychainService: 'personalfinance.session',
  keychainAccessible: Store.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};
const protectedOpts = {
  ...opts,
  keychainService: 'personalfinance.face',
  requireAuthentication: true,
  authenticationPrompt: 'Konfirmasi dengan Face ID',
};
const fallback = 'Face ID tidak tersedia atau pemeriksaan dibatalkan. Gunakan PIN.';
export const delay = async () => minutes(await Store.getItemAsync('minutes', opts));
export const setDelay = (n: number) => Store.setItemAsync('minutes', String(n), opts);
export const faceEnabled = async () => !!(await Store.getItemAsync('faceSalt', opts));
export async function disableFace() {
  await Store.deleteItemAsync('faceSalt', opts);
  await Store.deleteItemAsync('proof', protectedOpts);
}
async function available() {
  if (
    !(await Local.supportedAuthenticationTypesAsync()).includes(
      Local.AuthenticationType.FACIAL_RECOGNITION,
    ) ||
    !(await Local.isEnrolledAsync())
  )
    throw new PinError(fallback);
}
export async function enrollFace(salt: string) {
  try {
    await available();
    await disableFace();
    await Store.setItemAsync('proof', salt, protectedOpts);
    if ((await Store.getItemAsync('proof', protectedOpts)) !== salt) throw new Error();
    await Store.setItemAsync('faceSalt', salt, opts);
  } catch {
    throw new PinError(fallback);
  }
}
export async function proveFace(salt: string) {
  try {
    await available();
    if ((await Store.getItemAsync('faceSalt', opts)) !== salt) throw new Error();
    const proof = await Store.getItemAsync('proof', protectedOpts);
    if (!proof) await Store.deleteItemAsync('faceSalt', opts);
    if (proof !== salt) throw new Error();
  } catch {
    throw new PinError('Face ID gagal, dibatalkan, atau pendaftaran berubah. Gunakan PIN.');
  }
}
export const supportsFace = true;
export const shield = () =>
  requireNativeModule('PinKdf').privacyEpoch() as Promise<{
    epoch: number;
    background: number;
    elapsed: number;
  }>;
export const reveal = (epoch: number) =>
  requireNativeModule('PinKdf').reveal(epoch) as Promise<void>;
