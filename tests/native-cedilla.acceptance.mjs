import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';

const serial = process.env.ANDROID_SERIAL;
const adb = (...args) =>
  execFileSync('adb', ['-s', serial, ...args], { maxBuffer: 20 * 1024 * 1024 });

test('Leçons garde la cédille entière avec un espace sous sa pointe à 360 et 390 dp', () => {
  assert.ok(
    serial,
    'Définir ANDROID_SERIAL sur un émulateur Android affichant Leçons.',
  );
  assert.match(
    serial,
    /^emulator-\d+$/,
    'Utiliser un émulateur de test, jamais un téléphone.',
  );
  const size =
    adb('shell', 'wm', 'size')
      .toString()
      .match(/Override size: (\d+x\d+)/)?.[1] ?? 'reset';
  const density =
    adb('shell', 'wm', 'density')
      .toString()
      .match(/Override density: (\d+)/)?.[1] ?? 'reset';
  try {
    adb('shell', 'wm', 'density', '320');
    for (const width of [360, 390]) {
      adb('shell', 'wm', 'size', `${width * 2}x1688`);
      adb('shell', 'uiautomator', 'dump', '/sdcard/becertified-cedilla.xml');
      const xml = adb(
        'shell',
        'cat',
        '/sdcard/becertified-cedilla.xml',
      ).toString();
      const title = [
        ...xml.matchAll(
          /<node\b[^>]*text="Leçons"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g,
        ),
      ]
        .map((match) => match.slice(1).map(Number))
        .find(([left, , right]) => right - left > width);
      assert.ok(
        title,
        `Titre Leçons visible à ${width} dp; démarrer l’app sur cet écran.`,
      );
      const [left, top, right, bottom] = title;
      const pixels = adb('exec-out', 'screencap');
      const pixelWidth = pixels.readUInt32LE(0);
      const pixelHeight = pixels.readUInt32LE(4);
      assert.equal(pixels.readUInt32LE(8), 1, 'Capture RGBA_8888 requise.');
      const offset = pixels.length - pixelWidth * pixelHeight * 4;
      assert.ok(offset === 12 || offset === 16, 'En-tête screencap reconnu.');
      let lastInk = -1;
      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          const pixel = offset + (y * pixelWidth + x) * 4;
          if (
            pixels[pixel] < 100 &&
            pixels[pixel + 1] < 120 &&
            pixels[pixel + 2] < 120
          )
            lastInk = y;
        }
      }
      assert.ok(lastInk >= top, 'Encre du titre détectée.');
      const margin = bottom - 1 - lastInk;
      assert.ok(
        margin >= 8,
        `${width} dp : ${margin}px sous la pointe, minimum 8px (4dp).`,
      );
      console.log(`${width} dp : ${margin}px libres sous la cédille`);
    }
  } finally {
    adb('shell', 'wm', 'size', size);
    adb('shell', 'wm', 'density', density);
    adb('shell', 'rm', '-f', '/sdcard/becertified-cedilla.xml');
  }
});
