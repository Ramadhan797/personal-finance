import type { WalletChoice } from './fixtures';

export type ButtonsProps = { onAction: (label: string) => void };
export type SelectionProps = { value: number; onSelect: (value: number) => void };
export type SheetProps = { open: boolean; setOpen: (visible: boolean) => void };
export type DraftProps = {
  note: string;
  setNote: (note: string) => void;
  wallet: WalletChoice;
  setWallet: (wallet: WalletChoice) => void;
};
