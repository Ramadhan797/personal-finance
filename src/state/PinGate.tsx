import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Text } from 'react-native';
import { Page, Button, ui, Feedback, useAction } from '../components/controls';
import { PinInput } from '../components/PinInput';
import { forgotten, pinMessage } from '../security/pin';
import { pinService, pinNotice, watchPin } from '../security/pinPlatform';

export function PinGate({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<'checking' | 'locked' | 'open' | 'error'>('checking');
  const [pin, setPin] = useState('');
  const [hint, setHint] = useState('');
  const [attempt, setAttempt] = useState(0);
  const action = useAction();
  const generation = useRef(0);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      generation.current += 1;
      setPhase('checking');
      setHint('');
      setPin('');
      setAttempt((v) => v + 1);
    };
    const unsubscribe = watchPin(refresh);
    pinService
      .status()
      .then(({ enabled, until }) => {
        if (!active) return;
        setPhase(enabled ? 'locked' : 'open');
        if (enabled && until > Date.now())
          setHint(
            'Percobaan dibatasi hingga ' +
              new Date(until).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' }) +
              ' WIB.',
          );
      })
      .catch((error) => {
        if (active) {
          setHint(pinMessage(error));
          setPhase('error');
        }
      });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [attempt]);
  if (phase === 'open') return <>{children}</>;
  if (phase !== 'locked')
    return (
      <Page first title="Keamanan aplikasi">
        <Text style={ui.muted}>{phase === 'error' ? hint : 'Memeriksa status PIN…'}</Text>
        {phase === 'error' && (
          <Button
            label="Coba lagi"
            onPress={() => {
              setPhase('checking');
              setAttempt((v) => v + 1);
            }}
          />
        )}
      </Page>
    );
  return (
    <Page
      first
      title="Buka dengan PIN"
      subtitle="Masukkan PIN enam digit untuk membuka buku keuangan."
    >
      {!!pinNotice && <Text style={ui.muted}>{pinNotice}</Text>}
      <PinInput label="PIN" value={pin} onChange={setPin} />
      <Button
        primary
        label="Buka buku"
        disabled={action.busy || pin.length !== 6}
        onPress={() =>
          action.run(async () => {
            const request = generation.current;
            setHint('');
            setPin('');
            try {
              await pinService.verify(pin);
            } catch (error) {
              throw new Error(pinMessage(error));
            }
            if (request === generation.current) setPhase('open');
          })
        }
      />
      <Feedback message={action.error || hint} />
      <Text style={ui.muted}>{forgotten}</Text>
    </Page>
  );
}
