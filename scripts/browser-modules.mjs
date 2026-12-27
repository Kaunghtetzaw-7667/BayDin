import { stripTypeScriptTypes } from 'node:module';

export const browserModules = [
  'astrology', 'mahabote', 'tarot', 'tarotDeck', 'reading',
  'details', 'system-themes', 'product', 'history',
];

export function browserModule(source) {
  return stripTypeScriptTypes(source).replace(/(\bfrom\s*['"]\.\/[^'"]+)\.ts(['"])/g,'$1.js$2');
}
