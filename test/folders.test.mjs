import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const file = await readFile(new URL('../public/folders.js', import.meta.url), 'utf8');
const phone = (apps, folds) => {
  const none = () => {}, box = { S: { apps, folds }, SH: {}, A: {}, document: { addEventListener: none }, addEventListener: none };
  const f = vm.runInNewContext(`const has = (id) => S.apps.includes(id);\n${file.replace("'use strict';", '')}\n;({ homeItems, homeMove, foldOut })`, box);
  return { ...f, S: box.S, items: () => [...f.homeItems()], sorted: () => [...box.S.apps].sort().join('') };
};
const letters = () => [...'abcdefgh'];

test('an old save without folders looks the same as before', () => {
  assert.deepEqual(phone(letters()).items(), letters());
});

test('apps move before and after each other', () => {
  const p = phone(letters());
  p.homeMove('h', 'e', 'before');
  assert.equal(p.items().join(''), 'abcdhefg');
  p.homeMove('h', 'g', 'after');
  assert.equal(p.items().join(''), 'abcdefgh');
});

test('moving across the edge of the dock trades places, so the dock keeps its four', () => {
  const p = phone(letters());
  p.homeMove('g', 'b', 'before');
  assert.equal(p.items().join(''), 'agcdefbh');
});

test('dropping an app on another makes a folder, and nothing gets lost', () => {
  const p = phone(letters());
  p.homeMove('h', 'e', 'in');
  p.homeMove('f', 'f:1', 'in');
  assert.deepEqual(p.items(), ['a', 'b', 'c', 'd', 'f:1', 'g']);
  assert.deepEqual([...p.S.folds[0].a], ['e', 'h', 'f']);
  p.homeMove('f:1', 'g', 'after');
  assert.deepEqual(p.items(), ['a', 'b', 'c', 'd', 'g', 'f:1']);
  assert.equal(p.sorted(), 'abcdefgh');
});

test('a folder doesn’t go inside another folder', () => {
  const p = phone(letters());
  p.homeMove('f', 'e', 'in');
  p.homeMove('h', 'g', 'in');
  p.homeMove('f:1', 'f:2', 'in');
  assert.equal(p.S.folds.length, 2);
});

test('taking apps out, one or all, keeps every app', () => {
  const p = phone(letters());
  p.homeMove('f', 'e', 'in');
  p.homeMove('g', 'f:1', 'in');
  p.foldOut(1, 'e');
  assert.deepEqual(p.items(), ['a', 'b', 'c', 'd', 'f:1', 'h', 'e']);
  p.foldOut(1);
  assert.equal(p.S.folds.length, 0);
  assert.equal(p.sorted(), 'abcdefgh');
});

test('a folder left with one app turns back into that app', () => {
  const p = phone(letters());
  p.homeMove('f', 'e', 'in');
  p.S.apps = p.S.apps.filter((x) => x !== 'f');
  assert.equal(p.items().join(''), 'abcdegh');
});
