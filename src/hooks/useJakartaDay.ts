import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { DAY, dateKey } from '../domain/analytics';
import { parseJakarta } from '../utils/jakarta';

const today = () => parseJakarta(dateKey(Date.now()) + ' 00:00')!;
export function useJakartaDay() {
  const [day, setDay] = useState(today);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      const start = today();
      setDay(start);
      timer = setTimeout(update, Math.max(1, start + DAY - Date.now()));
    };
    update();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') update();
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, []);
  return day;
}
