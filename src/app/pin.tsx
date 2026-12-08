import { SessionSettings } from '../components/SessionSettings';
import { disableFace } from '../security/privacy';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { Page, Button, Feedback, ui, useAction } from '../components/controls';
import { PinInput } from '../components/PinInput';
import { forgotten, pinMessage } from '../security/pin';
import { pinNotice, pinService } from '../security/pinPlatform';

type Mode = 'loading' | 'error' | 'setup' | 'enabled' | 'change' | 'remove';
export default function PinSettings() {
  const [mode, setMode] = useState<Mode>('loading');
  const [attempt, setAttempt] = useState(0);
  const [current, setCurrent] = useState('');
  const [pin, setPin] = useState('');
  const [repeat, setRepeat] = useState('');
  const [notice, setNotice] = useState('');
  const action = useAction();
  function clear() {
    setCurrent('');
    setPin('');
    setRepeat('');
  }
  useEffect(() => {
    let active = true;
    pinService
      .status()
      .then(({ enabled }) => {
        if (active) setMode(enabled ? 'enabled' : 'setup');
      })
      .catch((error) => {
        if (active) {
          setMode('error');
          setNotice(pinMessage(error));
        }
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const submit = () =>
    action.run(async () => {
      clear();
      setNotice('');
      try {
        if (mode === 'setup') await pinService.setup(pin, repeat);
        else if (mode === 'change') await pinService.change(current, pin, repeat);
        else if (mode === 'remove') await pinService.remove(current);
        else return;
        if (mode === 'remove' || mode === 'change') await disableFace();
      } catch (error) {
        throw new Error(pinMessage(error));
      }
      setNotice(
        mode === 'remove'
          ? 'PIN telah dinonaktifkan.'
          : mode === 'change'
            ? 'PIN berhasil diubah.'
            : 'PIN telah diaktifkan.',
      );
      setMode(mode === 'remove' ? 'setup' : 'enabled');
    });
  const form = mode === 'setup' || mode === 'change' || mode === 'remove';
  return (
    <Page title="Keamanan PIN">
      {!!pinNotice && <Text style={ui.muted}>{pinNotice}</Text>}
      {mode === 'loading' && <Text style={ui.muted}>Memeriksa status PIN…</Text>}
      {mode === 'error' && (
        <Button
          label="Coba lagi"
          onPress={() => {
            setNotice('');
            setMode('loading');
            setAttempt((v) => v + 1);
          }}
        />
      )}
      {mode === 'enabled' && (
        <>
          <Text style={ui.label}>PIN aktif</Text>
          <SessionSettings />
          <Button
            label="Ubah PIN"
            onPress={() => {
              setNotice('');
              setMode('change');
            }}
          />
          <Button
            danger
            label="Nonaktifkan PIN"
            onPress={() => {
              setNotice('');
              setMode('remove');
            }}
          />
        </>
      )}
      {form && (
        <>
          <Text style={ui.muted}>
            {mode === 'setup'
              ? 'Lindungi buku dengan PIN enam digit saat aplikasi dibuka ulang.'
              : mode === 'change'
                ? 'Masukkan PIN saat ini dan pilih PIN baru.'
                : 'Setelah dinonaktifkan, buku dapat dibuka tanpa PIN. Masukkan PIN saat ini untuk melanjutkan.'}
          </Text>
          {mode !== 'setup' && (
            <PinInput label="PIN saat ini" value={current} onChange={setCurrent} />
          )}
          {mode !== 'remove' && (
            <>
              <PinInput label="PIN baru" value={pin} onChange={setPin} />
              <PinInput label="Konfirmasi PIN baru" value={repeat} onChange={setRepeat} />
            </>
          )}
          <Button
            primary
            label={mode === 'remove' ? 'Konfirmasi penonaktifan' : 'Simpan PIN'}
            disabled={action.busy}
            onPress={submit}
          />
        </>
      )}
      <Feedback message={action.error} />
      {!!notice && <Text style={ui.text}>{notice}</Text>}
      {mode === 'setup' && <Text style={ui.muted}>{forgotten}</Text>}
    </Page>
  );
}
