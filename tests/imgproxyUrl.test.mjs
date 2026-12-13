// Run with node --experimental-strip-types --test tests/imgproxyUrl.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { isImgproxyUrl, mpProfileImageUrl, mpThumbnailUrl, toImgproxyUrl } from '../utils/imgproxyUrl.ts';

const LIST_BASE = 'https://img.pplethai.org/unsafe/rs:fit:800:8000:1/plain/';
const ENCODED_BASE = 'https://img.pplethai.org/unsafe/rs:fit:1000:1000:1/plain/';
const GCS = 'https://storage.googleapis.com/pple-media/election-2569/directus-assets/photo.png';
const SAMPLE = `https://img.pplethai.org/unsafe/rs:fit:400:800:1/plain/${GCS}`;

test('already-proxied URLs are not wrapped or encoded', () => {
  assert.equal(mpThumbnailUrl(SAMPLE), SAMPLE);
  assert.equal(toImgproxyUrl(SAMPLE, ENCODED_BASE, true), SAMPLE);
  assert.equal(mpProfileImageUrl(SAMPLE), SAMPLE);
  assert.equal(mpThumbnailUrl(mpThumbnailUrl(GCS)), mpThumbnailUrl(GCS));
});

test('raw sources keep the original resizing, encoding and custom base', () => {
  assert.equal(mpThumbnailUrl(GCS), `${LIST_BASE}${GCS}`);
  assert.equal(mpProfileImageUrl(GCS), `${ENCODED_BASE}${encodeURIComponent(GCS)}`);
  assert.equal(toImgproxyUrl('photos/a.png', LIST_BASE), `${LIST_BASE}photos/a.png`);
  const custom = 'https://img.example/plain/';
  const local = 'https://storage.googleapis.com/mp-laws/local-img/%E0%B8%8A.png';
  assert.equal(toImgproxyUrl(local, custom, true), `${custom}${encodeURIComponent(local)}`);
});

test('empty values and Google Drive keep their previous behavior', () => {
  assert.equal(mpProfileImageUrl(''), '');
  assert.equal(isImgproxyUrl(null), false);
  assert.equal(isImgproxyUrl(undefined), false);
  assert.equal(mpProfileImageUrl('/images/local.png'), '/images/local.png');
  const drive = 'https://drive.google.com/file/d/1abcdefghijklmnopqrstuvwxyz/view';
  assert.equal(mpProfileImageUrl(drive), 'https://drive.google.com/thumbnail?id=1abcdefghijklmnopqrstuvwxyz&sz=w300');
  assert.equal(mpProfileImageUrl(LIST_BASE + drive), LIST_BASE + drive);
});

test('only HTTP(S) URLs on the exact imgproxy host count as proxied', () => {
  assert.equal(isImgproxyUrl('  https://IMG.pplethai.org/unsafe/x  '), true);
  assert.equal(toImgproxyUrl(`  ${SAMPLE}  `, LIST_BASE, true), SAMPLE);
  assert.equal(isImgproxyUrl('http://img.pplethai.org/unsafe/x'), true);
  assert.equal(isImgproxyUrl('ftp://img.pplethai.org/unsafe/x'), false);
  assert.equal(isImgproxyUrl('https://img.pplethai.org.example.com/unsafe/x'), false);
  assert.equal(isImgproxyUrl('https://example.com/img.pplethai.org/unsafe/x'), false);
  assert.equal(isImgproxyUrl('https://img.pplethai.org@example.com/unsafe/x'), false);
});

test('stored proxied MP and candidate photos are left unchanged', () => {
  for (const file of ['mock-mp-data.json', 'future-candidate-mp.json']) {
    const path = new URL(`../assets/data/${file}`, import.meta.url);
    const { list } = JSON.parse(readFileSync(path, 'utf8'));
    const proxied = list.filter(({ img }) => img?.startsWith('https://img.pplethai.org/'));
    assert.ok(proxied.length > 0);
    for (const { img } of proxied) {
      assert.equal(mpThumbnailUrl(img), img);
      assert.equal(toImgproxyUrl(img, ENCODED_BASE, true), img);
      assert.equal(mpProfileImageUrl(img), img);
    }
  }
});
