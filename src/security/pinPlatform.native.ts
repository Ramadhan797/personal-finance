import * as SecureStore from 'expo-secure-store';
import { getRandomBytesAsync } from 'expo-crypto';
import { requireNativeModule } from 'expo';
import Storage from 'expo-sqlite/kv-store';
import { createPinService, hex } from './pin';

const key = 'pin.v1';
const marker = 'pin.enrolled';
const options = {
  keychainService: 'com.ramadhan797.personalfinance.pin',
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};
let tail: Promise<void> = Promise.resolve();
export const pinService = createPinService({
  read: () => SecureStore.getItemAsync(key, options),
  write: (value) => SecureStore.setItemAsync(key, value, options),
  remove: () => SecureStore.deleteItemAsync(key, options),
  marked: async () => (await Storage.getItem(marker)) !== null,
  mark: (enabled) => (enabled ? Storage.setItem(marker, '1') : Storage.removeItem(marker)),
  salt: async () => hex(await getRandomBytesAsync(16)),
  derive: (pin, salt) =>
    requireNativeModule<{
      derive(pin: string, salt: string): Promise<string>;
    }>('PinKdf').derive(pin, salt),
  exclusive: (work) => {
    const result = tail.then(work);
    tail = result.then(
      () => {},
      () => {},
    );
    return result;
  },
});
export const pinNotice = '';
export const watchPin = (_listener: () => void) => () => {};
