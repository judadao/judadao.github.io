import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

for (const [name, maxBytes] of [['English', 65000], ['Chinese', 320000]]) {
  const path = '/assets/' + name + '_CV.pdf';
  const pdf = await readFile('public' + path);
  const text = pdf.toString('latin1');
  assert.ok(text.startsWith('%PDF') && text.trimEnd().endsWith('%%EOF'), path + ' is not a complete PDF');
  assert.equal(text.match(/\/Type\s*\/Page\b/g)?.length, 2, path + ' must have two pages');
  assert.ok(pdf.length < maxBytes, path + ' exceeds its download budget');
  assert.ok(text.includes('github.com/judadao/mqtt_field_bridge_app'), path + ' needs its MQTT link');
  console.log(name + ' resume verified, ' + pdf.length + ' bytes.');
}
