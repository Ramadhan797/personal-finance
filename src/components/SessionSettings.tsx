import { useContext, useEffect, useState } from 'react';
import { Text } from 'react-native';
import { LockSession } from '../state/PinGate';
import { intervals } from '../security/session';
import * as privacy from '../security/privacy';
import { pinService } from '../security/pinPlatform';
import { pinMessage } from '../security/pin';
import { Button, Feedback, Pick, ui, useAction } from './controls';
import { PinInput } from './PinInput';

export function SessionSettings() {
  const lock = useContext(LockSession);
  const [delay, setDelay] = useState<number>(0);
  const [face, setFace] = useState(false);
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const action = useAction();
  useEffect(() => {
    Promise.all([privacy.delay(), privacy.faceEnabled()])
      .then(([d, f]) => {
        setDelay(d);
        setFace(f);
      })
      .catch((e) => setMessage(pinMessage(e)));
  }, []);
  return (
    <>
      <Button label="Kunci sekarang" onPress={lock} />
      <Pick
        label="Kunci setelah meninggalkan aplikasi"
        value={String(delay)}
        options={intervals.map((n) => ({ value: String(n), label: n ? n + ' menit' : 'Segera' }))}
        onChange={(v) =>
          action.run(async () => {
            await privacy.setDelay(Number(v));
            setDelay(Number(v));
          })
        }
      />
      {privacy.supportsFace && (
        <>
          {!face && (
            <PinInput label="PIN untuk mengaktifkan Face ID" value={pin} onChange={setPin} />
          )}
          <Button
            label={face ? 'Nonaktifkan Face ID' : 'Aktifkan Face ID'}
            disabled={action.busy}
            onPress={() =>
              action.run(async () => {
                setPin('');
                try {
                  if (face) await privacy.disableFace();
                  else await pinService.enrollFace(pin, privacy.enrollFace);
                  setFace(!face);
                } catch (e) {
                  throw new Error(pinMessage(e));
                }
              })
            }
          />
        </>
      )}
      {!!message && <Text style={ui.muted}>{message}</Text>}
      <Feedback message={action.error} />
    </>
  );
}
