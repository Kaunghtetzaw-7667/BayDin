import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { deck } from '../lib/tarotDeck.ts';

test('the 1909 artwork includes a distinct JPEG for each picker number and the matching back', async () => {
  const folder = new URL('../public/cards/', import.meta.url);
  const names = deck.map(({number}) => String(number).padStart(2,'0') + '.jpg').concat('back.jpg');
  assert.deepEqual((await readdir(folder)).sort(), names);
  const images = await Promise.all(names.map(name => readFile(new URL(name,folder))));
  for (const file of images) {
    assert.ok(file.byteLength > 10_000);
    assert.deepEqual([...file.subarray(0,3)],[255,216,255]);
  }
  assert.equal(new Set(images.map(file => file.toString('base64'))).size,79);
});

test('artwork attribution maps Arcana and suit boundaries to the original scans', async () => {
  const credits = await readFile(new URL('../ARTWORK.md',import.meta.url),'utf8');
  for (const [file,archiveName] of [
    ['01','00_Fool'], ['09','08_Strength'], ['12','11_Justice'], ['22','21_World'],
    ['23','Wands_01'], ['37','Cups_01'], ['51','Swords_01'], ['65','Pentacles_01'], ['78','Pentacles_14'],
  ]) {
    const line = credits.split('\n').find(text => text.startsWith('| ' + file + '.jpg'));
    assert.ok(line?.includes('RWS1909_-_' + archiveName + '.jpeg'),file);
  }
  assert.match(credits,/back\.jpg .*Lilies_cropped\.jpg/);
});

