import type { DeviceCapability } from './provider';

export async function detectDevice(): Promise<DeviceCapability> {
  return 'unsupported-platform';
}

export const inferTransaction = undefined;
