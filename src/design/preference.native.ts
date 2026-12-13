import storage from 'expo-sqlite/kv-store';

export const readPreference = () => storage.getItemSync('finance.appearance');
export const writePreference = (value: string) => storage.setItemSync('finance.appearance', value);
