import {
  type ReactNode,
  createContext,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { AppState, Text } from 'react-native';
import { Page, Button, ui, Feedback, useAction } from '../components/controls';
import { PinInput } from '../components/PinInput';
import { forgotten, pinMessage } from '../security/pin';
import { pinService, pinNotice, watchPin } from '../security/pinPlatform';

import * as privacy from '../security/privacy';
import { expired } from '../security/session';
import { createAssistant, type LocalFinancialAssistant } from '../services/ai/provider';
import { detectDevice, inferTransaction } from '../services/ai/device';
import { AssistantContext } from '../services/ai/AssistantSession';

export const LockSession = createContext(() => {});
export function PinGate({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<'checking' | 'locked' | 'open' | 'error'>('checking');
  const session = useRef<AbortController | null>(null);
  const [assistant, setAssistant] = useState<LocalFinancialAssistant | null>(null);
  const [pin, setPin] = useState('');
  const [hint, setHint] = useState('');
  const [attempt, setAttempt] = useState(0);
  const action = useAction();
  const generation = useRef(0);
  const granted = useRef(false);
  const inactive = useRef<{ wall: number; mono: number } | null>(null);
  const sequence = useRef(0);
  const checkedEpoch = useRef(-1);
  const pendingUnlock = useRef<{
    request: number;
    background: number;
    epoch: number;
    biometric: boolean;
  } | null>(null);
  const [face, setFace] = useState(false);
  const [epoch, setEpoch] = useState(-1);
  const lock = useCallback(() => {
    session.current?.abort();
    granted.current = false;
    generation.current++;
    sequence.current++;
    setPin('');
    setHint('');
    setPhase('checking');
    setAttempt((n) => n + 1);
  }, []);
  useEffect(() => {
    let mounted = true;
    async function resume() {
      session.current?.abort();
      const seq = ++sequence.current;
      setPhase('checking');
      try {
        const token = await privacy.shield();
        if (mounted && seq === sequence.current) setEpoch(token.epoch);
        const status = await pinService.status();
        const timeout = status.enabled ? await privacy.delay().catch(() => 0) : 0;
        const bio = status.enabled && (await privacy.faceEnabled().catch(() => false));
        if (
          !mounted ||
          seq !== sequence.current ||
          (AppState.currentState && AppState.currentState !== 'active')
        )
          return;
        const start = inactive.current;
        if (start && expired(start.wall, Date.now(), performance.now() - start.mono, timeout))
          granted.current = false;
        if (token.epoch !== checkedEpoch.current && token.elapsed >= timeout * 60000)
          granted.current = false;
        checkedEpoch.current = token.epoch;
        inactive.current = null;
        const proof = pendingUnlock.current;
        pendingUnlock.current = null;
        if (
          proof &&
          proof.request === generation.current &&
          proof.background === token.background &&
          (proof.biometric || proof.epoch === token.epoch)
        )
          granted.current = true;
        if (!status.enabled) granted.current = true;
        else if (status.until > Date.now()) granted.current = false;
        setFace(bio);
        setHint(status.until > Date.now() ? 'Percobaan PIN masih dibatasi.' : '');
        setEpoch(token.epoch);
        const open = !status.enabled || granted.current;
        if (open) {
          session.current = new AbortController();
          setAssistant(
            createAssistant(
              detectDevice,
              session.current.signal,
              () => AppState.currentState === 'active',
              inferTransaction,
            ),
          );
        }
        setPhase(open ? 'open' : 'locked');
      } catch (error) {
        if (mounted && seq === sequence.current) {
          granted.current = false;
          setHint(pinMessage(error));
          setPhase('error');
        }
      }
    }
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void resume();
        return;
      }
      session.current?.abort();
      sequence.current++;
      if (state === 'background') generation.current++;
      inactive.current ??= { wall: Date.now(), mono: performance.now() };
      setPhase('checking');
      setPin('');
    });
    const unsubscribe = watchPin(lock);
    void resume();
    return () => {
      session.current?.abort();
      mounted = false;
      sub.remove();
      unsubscribe();
    };
  }, [lock, attempt]);
  useLayoutEffect(() => {
    if (phase === 'checking' || epoch < 0) return;
    const frame = requestAnimationFrame(() => {
      void privacy.reveal(epoch).catch(() => {
        session.current?.abort();
        granted.current = false;
        setPhase('error');
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [phase, epoch]);
  async function unlock(biometric: boolean) {
    const request = generation.current;
    const seq = sequence.current;
    setHint('');
    setPin('');
    try {
      const before = await privacy.shield();
      if (biometric) await pinService.verifyFace(privacy.proveFace);
      else await pinService.verify(pin);
      const after = await privacy.shield();
      if (before.background !== after.background || (!biometric && before.epoch !== after.epoch))
        return;
      if (request !== generation.current || (!biometric && seq !== sequence.current)) return;
      pendingUnlock.current = {
        request,
        background: after.background,
        epoch: after.epoch,
        biometric,
      };
    } catch (error) {
      throw new Error(pinMessage(error));
    }
    setPhase('checking');
    setAttempt((n) => n + 1);
  }
  if (phase === 'open')
    return (
      <LockSession.Provider value={lock}>
        <AssistantContext.Provider value={assistant}>{children}</AssistantContext.Provider>
      </LockSession.Provider>
    );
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
        onPress={() => action.run(() => unlock(false))}
      />
      {face && (
        <Button
          label="Buka dengan Face ID"
          disabled={action.busy}
          onPress={() => action.run(() => unlock(true))}
        />
      )}
      <Feedback message={action.error || hint} />
      <Text style={ui.muted}>{forgotten}</Text>
    </Page>
  );
}
