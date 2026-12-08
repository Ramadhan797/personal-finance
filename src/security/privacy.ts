import { minutes } from './session';
import { PinError } from './pin';
export const delay = async () => minutes(localStorage.getItem('pratinjau.kunci.menit'));
export const setDelay = async (n: number) =>
  localStorage.setItem('pratinjau.kunci.menit', String(n));
export const supportsFace = false;
export const faceEnabled = async () => false;
export const disableFace = async () => {};
export const proveFace = async (_salt: string) => {
  throw new PinError('Face ID tersedia pada iPhone yang mendukung.');
};
export const enrollFace = proveFace;
export const shield = async () => ({ epoch: 0, background: 0, elapsed: 0 });
export const reveal = async (_epoch: number) => {};
