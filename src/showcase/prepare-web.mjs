import { cpSync } from 'node:fs';

cpSync(new URL('../../public/fonts/', import.meta.url), new URL('./public/fonts/', import.meta.url), {
  recursive: true,
});
