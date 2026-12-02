import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { gunzipSync } from 'node:zlib';

const archivePath = resolve('xpay-source.tar.gz');
const tar = gunzipSync(readFileSync(archivePath));
const root = resolve('.');
let offset = 0;
let count = 0;

function octal(buf) {
  const value = buf.toString('utf8').replace(/\0.*$/, '').trim();
  return value ? parseInt(value, 8) : 0;
}

while (offset + 512 <= tar.length) {
  const header = tar.subarray(offset, offset + 512);
  if (header.every((byte) => byte === 0)) break;
  const name = header.subarray(0, 100).toString('utf8').replace(/\0.*$/, '');
  const prefix = header.subarray(345, 500).toString('utf8').replace(/\0.*$/, '');
  const entryName = prefix ? `${prefix}/${name}` : name;
  const size = octal(header.subarray(124, 136));
  const type = header[156];
  const dataStart = offset + 512;
  const next = dataStart + Math.ceil(size / 512) * 512;

  if (entryName.startsWith('xpay-app/') && (type === 0 || type === 48)) {
    const relative = entryName.slice('xpay-app/'.length);
    const target = resolve(root, relative);
    if (target !== root && !target.startsWith(root + sep)) throw new Error(`Unsafe archive path: ${entryName}`);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, tar.subarray(dataStart, dataStart + size));
    count += 1;
  }
  offset = next;
}
if (!count) throw new Error('No XPay source files found in archive.');
console.log(`Extracted ${count} XPay project files.`);
