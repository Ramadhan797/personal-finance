declare module 'pdf-lib/dist/pdf-lib.min.js' {
  export * from 'pdf-lib';
  const bundled: typeof import('pdf-lib');
  export default bundled;
}
