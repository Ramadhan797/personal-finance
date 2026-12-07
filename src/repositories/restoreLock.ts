export class RestoreBusy extends Error {
  constructor() {
    super('Pemulihan atau penulisan sedang berlangsung. Coba lagi setelah selesai.');
  }
}
