import { ThemedInput } from '../design/ThemeProvider';
import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { AppState, Text,  View } from 'react-native';
import { Button, Feedback, Page, ui, useAction } from '../components/controls';
import { PinInput } from '../components/PinInput';
import { useHome } from '../hooks/useHome';
import { PinError } from '../security/pin';
import { pinService } from '../security/pinPlatform';
import { shield } from '../security/privacy';
import { loadBook } from '../repositories/ledger';
import { BackupSizeError, createBackup, validatePhrase } from '../backup/format';
import { cipher, deliver } from '../backup/platform';

export default function Backup() {
  const { demo } = useHome();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [pin, setPin] = useState('');
  const [phrase, setPhrase] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [notice, setNotice] = useState('');
  const job = useRef<AbortController | null>(null);
  const action = useAction();
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setEnabled(null);
      pinService
        .status()
        .then((s) => {
          if (active) setEnabled(s.enabled);
        })
        .catch(() => {
          if (active) setNotice('Status keamanan tidak dapat dibaca. Buka kembali halaman ini.');
        });
      const cancel = () => {
        job.current?.abort();
        setPin('');
        setPhrase('');
        setConfirmation('');
      };
      const sub = AppState.addEventListener('change', (s) => {
        if (s !== 'active') cancel();
      });
      return () => {
        active = false;
        sub.remove();
        cancel();
      };
    }, []),
  );
  const run = () =>
    action.run(async () => {
      if (demo || enabled === null) return;
      validatePhrase(phrase, confirmation);
      const controller = new AbortController();
      job.current = controller;
      const { signal } = controller;
      setNotice('');
      setPin('');
      setPhrase('');
      setConfirmation('');
      try {
        const initial = await shield();
        const done = await pinService.withBackupAccess(pin, async () => {
          if (signal.aborted) return false;
          const book = await loadBook();
          const envelope = await createBackup(book, phrase, confirmation, cipher, signal);
          const current = await shield();
          if (
            signal.aborted ||
            current.epoch !== initial.epoch ||
            AppState.currentState !== 'active'
          )
            return false;
          return deliver(envelope, initial.epoch, signal);
        });
        if (!signal.aborted)
          setNotice(
            done ? 'Cadangan terenkripsi telah diserahkan untuk disimpan.' : 'Ekspor dibatalkan.',
          );
      } catch (error) {
        if (!signal.aborted)
          throw new Error(
            error instanceof PinError || error instanceof BackupSizeError
              ? error.message
              : 'Ekspor gagal. Coba lagi dari halaman cadangan.',
          );
      } finally {
        job.current = null;
      }
    });
  return (
    <Page
      title="Cadangan terenkripsi"
      subtitle="Simpan salinan buku dengan frasa sandi tersendiri. Simpan frasa di pengelola kata sandi. Frasa yang hilang tidak dapat dipulihkan."
    >
      {demo ? (
        <Text style={ui.muted}>Cadangan tersedia dalam mode lokal.</Text>
      ) : (
        <>
          <Text style={ui.muted}>
            Gunakan minimal 16 karakter. Pilih empat kata acak berbeda atau gunakan kata sandi yang
            dibuat pengelola kata sandi.
          </Text>
          {(['Frasa sandi cadangan', 'Ulangi frasa sandi'] as const).map((label, i) => (
            <View key={label} style={ui.field}>
              <Text style={ui.label}>{label}</Text>
              <ThemedInput
                accessibilityLabel={label}
                secureTextEntry
                autoComplete="off"
                autoCorrect={false}
                autoCapitalize="none"
                maxLength={256}
                style={ui.input}
                value={i ? confirmation : phrase}
                onChangeText={i ? setConfirmation : setPhrase}
              />
            </View>
          ))}
          {enabled && <PinInput label="PIN saat ini" value={pin} onChange={setPin} />}
          <Button
            primary
            label="Buat dan ekspor cadangan"
            disabled={action.busy || enabled === null}
            onPress={run}
          />
          {action.busy && (
            <Button
              label="Batalkan ekspor"
              onPress={() => {
                job.current?.abort();
                setNotice('Ekspor dibatalkan.');
              }}
            />
          )}
          <Feedback message={action.error} />
        </>
      )}
      {!!notice && <Text style={ui.muted}>{notice}</Text>}
    </Page>
  );
}
