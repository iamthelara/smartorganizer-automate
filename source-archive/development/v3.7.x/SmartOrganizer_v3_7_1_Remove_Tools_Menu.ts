/**
 * SmartOrganizer v3.7.1 — remove the redundant "05 | Tools & safety" home submenu.
 *
 * Input: untouched SmartOrganizer-v3_7_0-FINAL.flo (native v115, 477 blocks / 657 edges)
 * Output: SmartOrganizer-v3_7_1-MENU-CLEANUP-TEST.flo
 *
 * The duplicate scanner remains named "06 | Find duplicates" and still uses
 * Settings/06 and History/06, retaining compatibility with all saved data.
 * The deleted menu was informational only; this makes no changes to file
 * operations, safety preflights, hashing, presets, or Undo.
 *
 * Applies an allowlisted change to existing block #2 (two expressions),
 * rewires #122 (two edges), and removes six obsolete nodes/ten edges.
 * Reverting precisely these edits must reproduce the input FLO byte-for-byte.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { toModel, fromModel, validateModel, type Block } from './src/flo/model';
import { fieldKind } from './src/flo/blocks';
import { parseExpression } from './src/flo/exprparse';
import { renderExpression } from './src/flo/expr';
import { lintFlow, formatFindings } from './src/flo/lint';

const IN_NAME = 'SmartOrganizer-v3_7_0-FINAL.flo';
const OUT_NAME = 'SmartOrganizer-v3_7_1-MENU-CLEANUP-TEST.flo';
function fail(message: string): never {
  throw new Error(`STOP: ${message}\nOriginal v3.7.0 FLO remains untouched.`);
}
const argv = process.argv[2];
if (!argv || !argv.toLowerCase().endsWith('.flo') || !existsSync(argv)) {
  fail(`Provide the full path of ${IN_NAME} as the first argument.`);
}
const input = resolve(argv);
const output = join(dirname(input), OUT_NAME);
if (input.toLowerCase() === output.toLowerCase() || existsSync(output)) {
  fail(`The target already exists (will not overwrite): ${output}`);
}
const originalBytes = Buffer.from(readFileSync(input));
const original = toModel(new Uint8Array(originalBytes));
if (original.version !== 115 || original.blocks.length !== 477 ||
    original.connections.length !== 657) {
  fail(`Expected native v115, 477 blocks, 657 edges; got v${original.version}, ` +
       `${original.blocks.length} blocks, ${original.connections.length} edges.`);
}
if (!originalBytes.equals(Buffer.from(fromModel(original)))) {
  fail('AutomateWebBuilder could not round-trip the input byte-for-byte.');
}
const removed = new Set(['123', '124', '125', '126', '127', '262']);
const originalMap = new Map(original.blocks.map(b => [b.id, b]));
const originalNames = new Map(original.connections.map(c => [`${c.from}/${c.port}`, c.to]));
const readExpression = (v: unknown) => v == null ? '' : renderExpression(v as never);
const oldTitles = '["01 | Organize files", "02 | Move & organize", "03 | Undo previous sorting", "04 | View sorting history", "05 | Tools & safety", "06 | Find duplicates"]';
const newTitles = '["01 | Organize files", "02 | Move & organize", "03 | Undo previous sorting", "04 | View sorting history", "06 | Find duplicates"]';
const oldDescriptions = '["Sort within the selected source", "Choose another destination and processing scope", "Restore a previous sorting session", "Inspect history journals", "Saved setups and safety information", "Scan selected folder and subfolders; collect SHA-256-verified extra copies"]';
const newDescriptions = '["Sort within the selected source", "Choose another destination and processing scope", "Restore a previous sorting session", "Inspect history journals", "Scan selected folder and subfolders; collect SHA-256-verified extra copies"]';
function checkInput(): void {
  const menu = originalMap.get('2');
  const route = originalMap.get('122');
  if (!menu || menu.typeId !== 1052 || !route || route.typeId !== 1058) {
    fail('Unexpected menu or decision block identifiers.');
  }
  if (readExpression(menu.raw.choiceTitles) !== oldTitles ||
      readExpression(menu.raw.choiceDescriptions) !== oldDescriptions ||
      readExpression(route.raw.expression) !== 'mainMenuSelection[0] = 4') {
    fail('Home menu differs from expected v3.7.0; refusing blind patch.');
  }
  if (originalNames.get('122/onPositive') !== '123' ||
      originalNames.get('122/onNegative') !== '262' ||
      originalNames.get('262/onPositive') !== '364' ||
      originalNames.get('262/onNegative') !== '474') {
    fail('Existing home navigation differs from the verified graph.');
  }
  if ([...removed].some(id => !originalMap.has(id))) {
    fail('One or more obsolete information blocks are already missing.');
  }
  for (const e of original.connections) {
    if (removed.has(e.to) && !removed.has(e.from) && e.from !== '122') {
      fail(`Another part of the flow unexpectedly depends on removed block #${e.to}.`);
    }
  }
  if (fieldKind(1052, 'choiceTitles') !== 'expression' ||
      fieldKind(1052, 'choiceDescriptions') !== 'expression') {
    fail('Unexpected field schema for home menu.');
  }
}
function ensureGraph(m: typeof original, stage: string, expectedNodes: number, expectedEdges: number): void {
  if (m.version !== 115 || m.blocks.length !== expectedNodes ||
      m.connections.length !== expectedEdges) {
    fail(`${stage}: unexpected graph size (${m.blocks.length} blocks / ${m.connections.length} connections).`);
  }
  const ids = new Set(m.blocks.map(b => b.id));
  if (ids.size !== m.blocks.length) fail(`${stage}: duplicate block IDs.`);
  const adj = new Map(m.blocks.map(b => [b.id, [] as string[]]));
  for (const e of m.connections) {
    if (!ids.has(e.from) || !ids.has(e.to)) fail(`${stage}: dangling edge ${e.from}/${e.port} -> ${e.to}`);
    adj.get(e.from)!.push(e.to);
  }
  const seen = new Set<string>(['1']);
  const q = ['1'];
  for (let i = 0; i < q.length; i++) {
    for (const dest of adj.get(q[i]) ?? []) {
      if (!seen.has(dest)) { seen.add(dest); q.push(dest); }
    }
  }
  if (seen.size !== m.blocks.length) {
    fail(`${stage}: unreachable blocks: ${m.blocks.filter(b => !seen.has(b.id)).map(b => b.id).join(', ')}`);
  }
  const errors = validateModel(m);
  const lint = lintFlow(m);
  if (errors.length || lint.length) {
    fail(`${stage}: ${errors.length} validation errors; ${lint.length} lint findings:\n` +
         errors.join('\n') + '\n' + formatFindings(lint));
  }
  console.log(`${stage}: v115 / ${m.blocks.length} blocks / ${m.connections.length} edges; 0 lint findings.`);
}
checkInput();
ensureGraph(original, 'Original', 477, 657);
const model = toModel(new Uint8Array(originalBytes));
const byId = new Map(model.blocks.map(b => [b.id, b]));
const menu = byId.get('2')!;
menu.raw.choiceTitles = parseExpression(newTitles);
menu.raw.choiceDescriptions = parseExpression(newDescriptions);
// After dropping index 4 of the old menu, the final item (index 4)
// is now the duplicate scanner, which starts at block #364.
// Index 3 still represents View history (#474).
const edge = (from: string, port: string) =>
  model.connections.find(c => c.from === from && c.port === port);
const positive = edge('122', 'onPositive');
const negative = edge('122', 'onNegative');
if (!positive || !negative) fail('Home-menu decision is missing an outgoing edge.');
positive.to = '364';
negative.to = '474';
const oldEdges = model.connections.length;
model.connections = model.connections.filter(c => !removed.has(c.from) && !removed.has(c.to));
model.blocks = model.blocks.filter(b => !removed.has(b.id));
model.order = model.order.filter(id => !removed.has(id));
// Do not reset nextId. This prevents previous block IDs from being reused.
if (oldEdges - model.connections.length !== 10) {
  fail(`Expected exactly ten obsolete edges to be removed, got ${oldEdges-model.connections.length}.`);
}
function proof(candidate: typeof model, stage: string): void {
  ensureGraph(candidate, stage, 471, 647);
  const cur = new Map(candidate.blocks.map(b => [b.id, b]));
  const m = cur.get('2')!;
  if (readExpression(m.raw.choiceTitles) !== newTitles ||
      readExpression(m.raw.choiceDescriptions) !== newDescriptions ||
      candidate.connections.find(e=>e.from==='122'&&e.port==='onPositive')?.to !== '364' ||
      candidate.connections.find(e=>e.from==='122'&&e.port==='onNegative')?.to !== '474') {
    fail(`${stage}: patched home menu did not survive native export.`);
  }
  if ([...removed].some(id=>cur.has(id))) fail(`${stage}: obsolete nodes still present.`);
  // Reverse precisely the authorized changes. The restoration never replaces
  // any unchanged block or connection, and must match original input bytes.
  const restored = toModel(new Uint8Array(Buffer.from(fromModel(candidate))));
  const restoreMap = new Map(restored.blocks.map(b=>[b.id,b]));
  restoreMap.get('2')!.raw.choiceTitles = originalMap.get('2')!.raw.choiceTitles;
  restoreMap.get('2')!.raw.choiceDescriptions = originalMap.get('2')!.raw.choiceDescriptions;
  const rPositive = restored.connections.find(e=>e.from==='122'&&e.port==='onPositive')!;
  const rNegative = restored.connections.find(e=>e.from==='122'&&e.port==='onNegative')!;
  rPositive.to = '123';
  rNegative.to = '262';
  restored.blocks = original.blocks.map(b=>removed.has(b.id) ? b : restoreMap.get(b.id)!);
  const currentEdges = new Map(restored.connections.map(e=>[`${e.from}/${e.port}`,e]));
  restored.connections = original.connections.map(e=> {
    const k = `${e.from}/${e.port}`;
    if (removed.has(e.from)) return e;
    const current = currentEdges.get(k);
    if (!current || current.to !== e.to) fail(`${stage}: unexpected change in ${k}.`);
    return current;
  });
  restored.order = [...original.order];
  restored.nextId = original.nextId;
  if (!originalBytes.equals(Buffer.from(fromModel(restored)))) {
    fail(`${stage}: reverse-edit preservation did not reproduce source byte-for-byte.`);
  }
}
proof(model, 'Patched');
const outputBytes = Buffer.from(fromModel(model));
const reloaded = toModel(new Uint8Array(outputBytes));
proof(reloaded, 'Export/reimport');
if (!outputBytes.equals(Buffer.from(fromModel(reloaded)))) fail('New output is not round-trip stable.');
writeFileSync(output, outputBytes, { flag: 'wx' });
console.log('\nSUCCESS: ' + output);
console.log('Removed information-only menu and 6 obsolete blocks. No file-operation logic changed.');
console.log('HOME: 01, 02, 03, 04, 06; "06" and Settings/06 + History/06 remain unchanged.');
console.log('TEST FIRST. Existing stable v3.7.0 is unchanged.');
