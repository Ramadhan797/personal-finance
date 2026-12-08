import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import { capabilityStates, type DeviceCapability } from './provider';

export async function detectDevice(): Promise<DeviceCapability> {
  if (Platform.OS !== 'ios') return 'unsupported-platform';
  const module = requireOptionalNativeModule<{ capability(): Promise<DeviceCapability> }>(
    'AssistantCapability',
  );
  const state = await module?.capability();
  return state && capabilityStates.includes(state) ? state : 'unknown';
}
