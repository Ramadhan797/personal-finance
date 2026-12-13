export const readPreference = () => localStorage.getItem('finance.appearance');
export const writePreference = (value: string) => localStorage.setItem('finance.appearance', value);
