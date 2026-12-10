import { requireOptionalNativeModule } from 'expo';
import { randomUUID } from 'expo-crypto';
import { Platform } from 'react-native';
import { capabilityStates, type DeviceCapability } from './provider';

interface NativeAssistant {
  capability(): Promise<DeviceCapability>;
  generate(id: string, text: string): Promise<unknown>;
  cancel(id: string): Promise<void>;
}
const native = () => requireOptionalNativeModule<NativeAssistant>('AssistantCapability');

export async function inferTransaction(text: string, signal: AbortSignal): Promise<unknown> {
  const module = native();
  if (!module || signal.aborted) return null;
  const id = randomUUID();
  const cancel = () => {
    void module.cancel(id).catch(() => {});
  };
  signal.addEventListener('abort', cancel);
  try {
    return await module.generate(id, text);
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}

export async function detectDevice(): Promise<DeviceCapability> {
  if (Platform.OS !== 'ios') return 'unsupported-platform';
  const module = native();
  if (!module || typeof module.generate !== 'function' || typeof module.cancel !== 'function')
    return 'unknown';
  const state = await module.capability();
  return state && capabilityStates.includes(state) ? state : 'unknown';
}
