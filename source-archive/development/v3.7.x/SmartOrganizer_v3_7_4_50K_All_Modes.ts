/**
 * SmartOrganizer v3.7.4 TEST — 50,000-file cap for 01, 02 and 05 plus clean home menu, rename duplicates mode 06 -> 05,
 * and give the three Settings and History mode folders human-readable names.
 *
 * INPUT  : Native SmartOrganizer-v3_7_0-FINAL.flo (v115, 477 blocks / 657 edges)
 * OUTPUT : SmartOrganizer-v3_7_4-50K-ALL-MODES-TEST.flo
 *
 * Home menu: 01 Organize, 02 Move, 03 Undo, 04 History, 05 Duplicates.
 * New folders on primary storage, under BOTH Settings/ and History/:
 *   01 - Organize Files
 *   02 - Move and Organize
 *   05 - Find Duplicates
 *
 * IMPORTANT: Older numeric folders on the phone are NOT automatically renamed.
 * Back them up and COPY contents to the corresponding named folder manually.
 * The root Legacy history folder is still supported.
 *
 * No file-moving, sorting, duplicate hashing, preset format or Undo algorithms
 * are changed. Modes 01/02 increase the collected-files cap from 20,000 to 50,000; mode 05 increases from 5,000 to 50,000.
 * CAUTION: FileList still materializes the entire recursive list in memory.
 * This patch does NOT implement incremental or streaming scanning. The independent 5,000-pending-folder guard for 01/02 remains unchanged. Six obsolete informational menu blocks are removed.
 * This script does NOT touch phone files or overwrite the source .flo.
 */
import { existsSync,readFileSync,writeFileSync } from 'node:fs';
import { dirname,join,resolve } from 'node:path';
import { toModel,fromModel,validateModel, type Block } from './src/flo/model';
import { fieldKind } from './src/flo/blocks';
import { parseExpression } from './src/flo/exprparse';
import { renderExpression } from './src/flo/expr';
import { lintFlow,formatFindings } from './src/flo/lint';

const outputName='SmartOrganizer-v3_7_4-50K-ALL-MODES-TEST.flo';
function stop(msg:string):never{throw new Error('STOP: '+msg+'\nOriginal v3.7.0 FLO is unchanged.');}
const arg=process.argv[2];
if (!arg || !arg.toLowerCase().endsWith('.flo') || !existsSync(arg))
  stop('Supply the native v3.7.0 FINAL .flo as an argument.');
const input=resolve(arg);
const output=join(dirname(input),outputName);
if (input.toLowerCase()===output.toLowerCase() || existsSync(output))
  stop('Output already exists, refusing to overwrite: '+output);
const sourceBytes=Buffer.from(readFileSync(input));
const original=toModel(new Uint8Array(sourceBytes));
if (original.version!==115 || original.blocks.length!==477 || original.connections.length!==657)
  stop(`Wrong native source flow; expected v115 / 477 blocks / 657 edges. Found v${original.version} / ${original.blocks.length} / ${original.connections.length}.`);
if (!sourceBytes.equals(Buffer.from(fromModel(original))))
  stop('Source does not round-trip byte-for-byte with installed AutomateWebBuilder.');
const read=(v:unknown)=>v==null?'':renderExpression(v as never);
const originalBlocks=new Map(original.blocks.map(b=>[b.id,b]));
const connectionMap=new Map(original.connections.map(e=>[`${e.from}/${e.port}`,e.to]));
const obsolete=new Set(['123','124','125','126','127','262']);
if(connectionMap.get('122/onPositive')!=='123'||connectionMap.get('122/onNegative')!=='262'||
   connectionMap.get('262/onPositive')!=='364'||connectionMap.get('262/onNegative')!=='474')
  stop('Unexpected original home menu routing.');
for (const id of obsolete) if(!originalBlocks.has(id)) stop('Original is missing old information block #'+id);
for (const e of original.connections) {
  if(obsolete.has(e.to) && !obsolete.has(e.from) && e.from!=='122')
    stop(`Unexpected external link into removed submenu: ${e.from}/${e.port} -> ${e.to}`);
}
function audit(m:typeof original,stage:string,blocks:number,edges:number):void {
  if(m.version!==115||m.blocks.length!==blocks||m.connections.length!==edges)
    stop(`${stage}: wrong native format or graph size.`);
  const ids=new Set(m.blocks.map(b=>b.id));
  if(ids.size!==m.blocks.length)stop(`${stage}: duplicate IDs`);
  const adj=new Map(m.blocks.map(b=>[b.id,[] as string[]]));
  for(const e of m.connections){
    if(!ids.has(e.from)||!ids.has(e.to)) stop(`${stage}: dangling ${e.from}/${e.port} to ${e.to}`);
    adj.get(e.from)!.push(e.to);
  }
  const seen=new Set(['1']);const q=['1'];
  for(let i=0;i<q.length;i++)for(const to of adj.get(q[i])??[]){
    if(!seen.has(to)){seen.add(to);q.push(to);}
  }
  if(seen.size!==m.blocks.length)stop(`${stage}: unreachable nodes: ${m.blocks.filter(b=>!seen.has(b.id)).map(b=>b.id).join(', ')}`);
  const errors=validateModel(m);
  const lint=lintFlow(m);
  if(errors.length||lint.length)stop(`${stage}: ${errors.length} validation errors; ${lint.length} lint findings.\n`+
      errors.join('\n')+'\n'+formatFindings(lint));
  console.log(`${stage}: v115; ${m.blocks.length} blocks / ${m.connections.length} edges; 0 lint findings.`);
}
audit(original,'Original',477,657);
type Change={id:string;field:string;before:string;after:string};
const changes:Change[] = [
  {
    "id": "170",
    "field": "expression",
    "before": "#scanQueue > 5000 || #allFiles > 20000",
    "after": "#scanQueue > 5000 || #allFiles > 50000"
  },
  {
    "id": "171",
    "field": "message",
    "before": "\"The safety limit was reached BEFORE moving files.\\n\\nPending folders: \" ++ #scanQueue ++ \"\\nFiles collected: \" ++ #allFiles ++ \"\\n\\nChoose a smaller source or exclude more directories. No files have been moved in this session.\"",
    "after": "\"The safety limit was reached BEFORE moving files.\\n\\nPending folders: \" ++ #scanQueue ++ \" (max 5000)\\nFiles collected: \" ++ #allFiles ++ \" (max 50000)\\n\\nChoose a smaller source or exclude more directories. No files have been moved in this session.\""
  },
  {
    "id": "2",
    "field": "choiceTitles",
    "before": "[\"01 | Organize files\", \"02 | Move & organize\", \"03 | Undo previous sorting\", \"04 | View sorting history\", \"05 | Tools & safety\", \"06 | Find duplicates\"]",
    "after": "[\"01 | Organize files\", \"02 | Move & organize\", \"03 | Undo previous sorting\", \"04 | View sorting history\", \"05 | Find duplicates\"]"
  },
  {
    "id": "473",
    "field": "choiceTitles",
    "before": "[\"01 | Organize files\", \"02 | Move & organize\", \"06 | Find duplicates\", \"Legacy | Older unclassified sessions\"]",
    "after": "[\"01 | Organize Files\", \"02 | Move and Organize\", \"05 | Find Duplicates\", \"Legacy | Older unclassified sessions\"]"
  },
  {
    "id": "77",
    "field": "value",
    "before": "storage(\"primary\", \"SmartOrganizer/History\") ++ (undoHistoryMode[0] = 0 ? \"/01\" : undoHistoryMode[0] = 1 ? \"/02\" : undoHistoryMode[0] = 2 ? \"/06\" : \"\")",
    "after": "storage(\"primary\", \"SmartOrganizer/History\") ++ (undoHistoryMode[0] = 0 ? \"/01 - Organize Files\" : undoHistoryMode[0] = 1 ? \"/02 - Move and Organize\" : undoHistoryMode[0] = 2 ? \"/05 - Find Duplicates\" : \"\")"
  },
  {
    "id": "81",
    "field": "title",
    "before": "\"03 | Undo — \" ++ [\"01\", \"02\", \"06\", \"Legacy\"][undoHistoryMode[0]] ++ \" sessions\"",
    "after": "\"03 | Undo — \" ++ [\"01 - Organize Files\", \"02 - Move and Organize\", \"05 - Find Duplicates\", \"Legacy\"][undoHistoryMode[0]] ++ \" sessions\""
  },
  {
    "id": "84",
    "field": "message",
    "before": "\"Selected mode: \" ++ [\"01\", \"02\", \"06\", \"Legacy\"][undoHistoryMode[0]] ++ \"\\nJournal:\\n\" ++ historyFile ++ \"\\n\\nRestore completed moves in reverse order? Existing files will not be overwritten. Changed files may be skipped. Test on disposable files first.\"",
    "after": "\"Selected mode: \" ++ [\"01 - Organize Files\", \"02 - Move and Organize\", \"05 - Find Duplicates\", \"Legacy\"][undoHistoryMode[0]] ++ \"\\nJournal:\\n\" ++ historyFile ++ \"\\n\\nRestore completed moves in reverse order? Existing files will not be overwritten. Changed files may be skipped. Test on disposable files first.\""
  },
  {
    "id": "131",
    "field": "value",
    "before": "(undoHistoryMode[0] = 3 ? (contains(split(undoHistoryEntry, \"/\")[-1], \"_dup_\") ? \"06 (Legacy)\" : \"Legacy (01/02 unknown)\") : [\"01\", \"02\", \"06\", \"Legacy\"][undoHistoryMode[0]]) ++ \"  |  \" ++ ((substr(split(undoHistoryEntry, \"/\")[-1], 0, 8) = \"session_\" && substr(split(undoHistoryEntry, \"/\")[-1], 18, 1) = \"_\" && substr(split(undoHistoryEntry, \"/\")[-1], 27, 1) = \"_\") && #(split(undoHistoryEntry, \"/\")[-1]) > 43 ? (substr(split(undoHistoryEntry, \"/\")[-1], 8, 10) ++ \" \" ++ replaceAll(substr(split(undoHistoryEntry, \"/\")[-1], 19, 8), \"-\", \":\")) ++ \"  |  \" ++ substr(split(undoHistoryEntry, \"/\")[-1], 28, #(split(undoHistoryEntry, \"/\")[-1]) - 43) : (substr(split(undoHistoryEntry, \"/\")[-1], 0, 8) = \"session_\" && substr(split(undoHistoryEntry, \"/\")[-1], 18, 1) = \"_\" && substr(split(undoHistoryEntry, \"/\")[-1], 27, 1) = \"_\") ? (substr(split(undoHistoryEntry, \"/\")[-1], 8, 10) ++ \" \" ++ replaceAll(substr(split(undoHistoryEntry, \"/\")[-1], 19, 8), \"-\", \":\")) ++ \"  |  previous format\" : \"Legacy  |  \" ++ substr(split(undoHistoryEntry, \"/\")[-1], 0, 8))",
    "after": "(undoHistoryMode[0] = 3 ? (contains(split(undoHistoryEntry, \"/\")[-1], \"_dup_\") ? \"05 (Legacy)\" : \"Legacy (01/02 unknown)\") : [\"01 - Organize Files\", \"02 - Move and Organize\", \"05 - Find Duplicates\", \"Legacy\"][undoHistoryMode[0]]) ++ \"  |  \" ++ ((substr(split(undoHistoryEntry, \"/\")[-1], 0, 8) = \"session_\" && substr(split(undoHistoryEntry, \"/\")[-1], 18, 1) = \"_\" && substr(split(undoHistoryEntry, \"/\")[-1], 27, 1) = \"_\") && #(split(undoHistoryEntry, \"/\")[-1]) > 43 ? (substr(split(undoHistoryEntry, \"/\")[-1], 8, 10) ++ \" \" ++ replaceAll(substr(split(undoHistoryEntry, \"/\")[-1], 19, 8), \"-\", \":\")) ++ \"  |  \" ++ substr(split(undoHistoryEntry, \"/\")[-1], 28, #(split(undoHistoryEntry, \"/\")[-1]) - 43) : (substr(split(undoHistoryEntry, \"/\")[-1], 0, 8) = \"session_\" && substr(split(undoHistoryEntry, \"/\")[-1], 18, 1) = \"_\" && substr(split(undoHistoryEntry, \"/\")[-1], 27, 1) = \"_\") ? (substr(split(undoHistoryEntry, \"/\")[-1], 8, 10) ++ \" \" ++ replaceAll(substr(split(undoHistoryEntry, \"/\")[-1], 19, 8), \"-\", \":\")) ++ \"  |  previous format\" : \"Legacy  |  \" ++ substr(split(undoHistoryEntry, \"/\")[-1], 0, 8))"
  },
  {
    "id": "364",
    "field": "title",
    "before": "\"06 | Previous saved exclusions?\"",
    "after": "\"05 | Previous saved exclusions?\""
  },
  {
    "id": "364",
    "field": "message",
    "before": "\"Load existing JSON presets from SmartOrganizer/Settings/06 automatically.\\n\\nYou can also browse for a JSON saved elsewhere, or configure a new scan.\"",
    "after": "\"Load existing JSON presets from SmartOrganizer/Settings/05 - Find Duplicates automatically.\\n\\nYou can also browse for a JSON saved elsewhere, or configure a new scan.\""
  },
  {
    "id": "446",
    "field": "title",
    "before": "\"06 | Load saved duplicate preset\"",
    "after": "\"05 | Load saved duplicate preset\""
  },
  {
    "id": "446",
    "field": "choiceTitles",
    "before": "[\"Saved presets in Settings/06\", \"Browse elsewhere for a JSON file\", \"Configure manually\"]",
    "after": "[\"Saved presets in Settings/05 - Find Duplicates\", \"Browse elsewhere for a JSON file\", \"Configure manually\"]"
  },
  {
    "id": "449",
    "field": "value",
    "before": "storage(\"primary\", \"SmartOrganizer/Settings/06\")",
    "after": "storage(\"primary\", \"SmartOrganizer/Settings/05 - Find Duplicates\")"
  },
  {
    "id": "459",
    "field": "title",
    "before": "\"06 | Settings presets\"",
    "after": "\"05 | Settings presets\""
  },
  {
    "id": "467",
    "field": "message",
    "before": "\"This 06 preset refers to a protected folder. Choose a different preset or configure manually.\"",
    "after": "\"This 05 preset refers to a protected folder. Choose a different preset or configure manually.\""
  },
  {
    "id": "406",
    "field": "title",
    "before": "\"06 | Review saved exclusions\"",
    "after": "\"05 | Review saved exclusions\""
  },
  {
    "id": "266",
    "field": "title",
    "before": "\"06 | Content duplicate scanner\"",
    "after": "\"05 | Content duplicate scanner\""
  },
  {
    "id": "316",
    "field": "title",
    "before": "\"06 | Verified duplicates — review\"",
    "after": "\"05 | Verified duplicates — review\""
  },
  {
    "id": "319",
    "field": "value",
    "before": "storage(\"primary\", \"SmartOrganizer/History\") ++ \"/06\"",
    "after": "storage(\"primary\", \"SmartOrganizer/History\") ++ \"/05 - Find Duplicates\""
  },
  {
    "id": "337",
    "field": "title",
    "before": "\"06 | Duplicates collected\"",
    "after": "\"05 | Duplicates collected\""
  },
  {
    "id": "372",
    "field": "title",
    "before": "\"06 | Exclude folders?\"",
    "after": "\"05 | Exclude folders?\""
  },
  {
    "id": "375",
    "field": "title",
    "before": "\"06 | Select excluded folders\"",
    "after": "\"05 | Select excluded folders\""
  },
  {
    "id": "378",
    "field": "title",
    "before": "\"06 | Save exclusion preset?\"",
    "after": "\"05 | Save exclusion preset?\""
  },
  {
    "id": "378",
    "field": "message",
    "before": "\"Folder: \" ++ dupRoot ++ \"\\nExcluded folders: \" ++ #dupExclusions ++ \"\\n\\nSave these settings in SmartOrganizer/Settings/06 for a future duplicate scan?\"",
    "after": "\"Folder: \" ++ dupRoot ++ \"\\nExcluded folders: \" ++ #dupExclusions ++ \"\\n\\nSave these settings in SmartOrganizer/Settings/05 - Find Duplicates for a future duplicate scan?\""
  },
  {
    "id": "383",
    "field": "title",
    "before": "\"06 | Saved preset\"",
    "after": "\"05 | Saved preset\""
  },
  {
    "id": "384",
    "field": "title",
    "before": "\"06 | Could not save\"",
    "after": "\"05 | Could not save\""
  },
  {
    "id": "377",
    "field": "title",
    "before": "\"06 | No subfolders\"",
    "after": "\"05 | No subfolders\""
  },
  {
    "id": "407",
    "field": "title",
    "before": "\"06 | Preset cannot be used\"",
    "after": "\"05 | Preset cannot be used\""
  },
  {
    "id": "367",
    "field": "value",
    "before": "storage(\"primary\", \"SmartOrganizer/Settings/06\")",
    "after": "storage(\"primary\", \"SmartOrganizer/Settings/05 - Find Duplicates\")"
  },
  {
    "id": "394",
    "field": "title",
    "before": "\"06 | Choose saved exclusions\"",
    "after": "\"05 | Choose saved exclusions\""
  },
  {
    "id": "371",
    "field": "title",
    "before": "\"06 | No presets in Settings/06\"",
    "after": "\"05 | No presets in Settings/05 - Find Duplicates\""
  },
  {
    "id": "371",
    "field": "message",
    "before": "\"No saved 06 preset matches this folder. Select exclusions manually, then save a new 06 preset.\"",
    "after": "\"No saved 05 preset matches this folder. Select exclusions manually, then save a new 05 preset.\""
  },
  {
    "id": "464",
    "field": "message",
    "before": "\"This file is not a compatible 06 preset. No files changed.\"",
    "after": "\"This file is not a compatible 05 preset. No files changed.\""
  },
  {
    "id": "408",
    "field": "title",
    "before": "\"06 | Preset read failed\"",
    "after": "\"05 | Preset read failed\""
  },
  {
    "id": "462",
    "field": "title",
    "before": "\"No saved 06 presets\"",
    "after": "\"No saved 05 presets\""
  },
  {
    "id": "462",
    "field": "message",
    "before": "\"No dup_profile_*.json files found inside SmartOrganizer/Settings/06. Browse another location or configure manually.\"",
    "after": "\"No dup_profile_*.json files found inside SmartOrganizer/Settings/05 - Find Duplicates. Browse another location or configure manually.\""
  },
  {
    "id": "472",
    "field": "value",
    "before": "storage(\"primary\", \"SmartOrganizer/Settings/06\")",
    "after": "storage(\"primary\", \"SmartOrganizer/Settings/05 - Find Duplicates\")"
  },
  {
    "id": "474",
    "field": "choiceTitles",
    "before": "[\"01 | Organize files\", \"02 | Move & organize\", \"06 | Find duplicates\", \"Legacy | Older unclassified sessions\"]",
    "after": "[\"01 | Organize Files\", \"02 | Move and Organize\", \"05 | Find Duplicates\", \"Legacy | Older unclassified sessions\"]"
  },
  {
    "id": "68",
    "field": "value",
    "before": "storage(\"primary\", \"SmartOrganizer/History\") ++ (viewHistoryMode[0] = 0 ? \"/01\" : viewHistoryMode[0] = 1 ? \"/02\" : viewHistoryMode[0] = 2 ? \"/06\" : \"\")",
    "after": "storage(\"primary\", \"SmartOrganizer/History\") ++ (viewHistoryMode[0] = 0 ? \"/01 - Organize Files\" : viewHistoryMode[0] = 1 ? \"/02 - Move and Organize\" : viewHistoryMode[0] = 2 ? \"/05 - Find Duplicates\" : \"\")"
  },
  {
    "id": "72",
    "field": "title",
    "before": "\"04 | History — \" ++ [\"01\", \"02\", \"06\", \"Legacy\"][viewHistoryMode[0]] ++ \" sessions\"",
    "after": "\"04 | History — \" ++ [\"01 - Organize Files\", \"02 - Move and Organize\", \"05 - Find Duplicates\", \"Legacy\"][viewHistoryMode[0]] ++ \" sessions\""
  },
  {
    "id": "135",
    "field": "value",
    "before": "(viewHistoryMode[0] = 3 ? (contains(split(historyDisplayEntry, \"/\")[-1], \"_dup_\") ? \"06 (Legacy)\" : \"Legacy (01/02 unknown)\") : [\"01\", \"02\", \"06\", \"Legacy\"][viewHistoryMode[0]]) ++ \"  |  \" ++ ((substr(split(historyDisplayEntry, \"/\")[-1], 0, 8) = \"session_\" && substr(split(historyDisplayEntry, \"/\")[-1], 18, 1) = \"_\" && substr(split(historyDisplayEntry, \"/\")[-1], 27, 1) = \"_\") && #(split(historyDisplayEntry, \"/\")[-1]) > 43 ? (substr(split(historyDisplayEntry, \"/\")[-1], 8, 10) ++ \" \" ++ replaceAll(substr(split(historyDisplayEntry, \"/\")[-1], 19, 8), \"-\", \":\")) ++ \"  |  \" ++ substr(split(historyDisplayEntry, \"/\")[-1], 28, #(split(historyDisplayEntry, \"/\")[-1]) - 43) : (substr(split(historyDisplayEntry, \"/\")[-1], 0, 8) = \"session_\" && substr(split(historyDisplayEntry, \"/\")[-1], 18, 1) = \"_\" && substr(split(historyDisplayEntry, \"/\")[-1], 27, 1) = \"_\") ? (substr(split(historyDisplayEntry, \"/\")[-1], 8, 10) ++ \" \" ++ replaceAll(substr(split(historyDisplayEntry, \"/\")[-1], 19, 8), \"-\", \":\")) ++ \"  |  previous format\" : \"Legacy  |  \" ++ substr(split(historyDisplayEntry, \"/\")[-1], 0, 8))",
    "after": "(viewHistoryMode[0] = 3 ? (contains(split(historyDisplayEntry, \"/\")[-1], \"_dup_\") ? \"05 (Legacy)\" : \"Legacy (01/02 unknown)\") : [\"01 - Organize Files\", \"02 - Move and Organize\", \"05 - Find Duplicates\", \"Legacy\"][viewHistoryMode[0]]) ++ \"  |  \" ++ ((substr(split(historyDisplayEntry, \"/\")[-1], 0, 8) = \"session_\" && substr(split(historyDisplayEntry, \"/\")[-1], 18, 1) = \"_\" && substr(split(historyDisplayEntry, \"/\")[-1], 27, 1) = \"_\") && #(split(historyDisplayEntry, \"/\")[-1]) > 43 ? (substr(split(historyDisplayEntry, \"/\")[-1], 8, 10) ++ \" \" ++ replaceAll(substr(split(historyDisplayEntry, \"/\")[-1], 19, 8), \"-\", \":\")) ++ \"  |  \" ++ substr(split(historyDisplayEntry, \"/\")[-1], 28, #(split(historyDisplayEntry, \"/\")[-1]) - 43) : (substr(split(historyDisplayEntry, \"/\")[-1], 0, 8) = \"session_\" && substr(split(historyDisplayEntry, \"/\")[-1], 18, 1) = \"_\" && substr(split(historyDisplayEntry, \"/\")[-1], 27, 1) = \"_\") ? (substr(split(historyDisplayEntry, \"/\")[-1], 8, 10) ++ \" \" ++ replaceAll(substr(split(historyDisplayEntry, \"/\")[-1], 19, 8), \"-\", \":\")) ++ \"  |  previous format\" : \"Legacy  |  \" ++ substr(split(historyDisplayEntry, \"/\")[-1], 0, 8))"
  },
  {
    "id": "14",
    "field": "value",
    "before": "storage(\"primary\", \"SmartOrganizer/History\") ++ (organizeAction = 0 ? \"/01\" : \"/02\")",
    "after": "storage(\"primary\", \"SmartOrganizer/History\") ++ (organizeAction = 0 ? \"/01 - Organize Files\" : \"/02 - Move and Organize\")"
  },
  {
    "id": "422",
    "field": "value",
    "before": "storage(\"primary\", \"SmartOrganizer/Settings\") ++ (organizeAction = 0 ? \"/01\" : \"/02\")",
    "after": "storage(\"primary\", \"SmartOrganizer/Settings\") ++ (organizeAction = 0 ? \"/01 - Organize Files\" : \"/02 - Move and Organize\")"
  },
  {
    "id": "211",
    "field": "value",
    "before": "storage(\"primary\", \"SmartOrganizer/Settings\") ++ (organizeAction = 0 ? \"/01\" : \"/02\")",
    "after": "storage(\"primary\", \"SmartOrganizer/Settings\") ++ (organizeAction = 0 ? \"/01 - Organize Files\" : \"/02 - Move and Organize\")"
  },
  {
    "id": "223",
    "field": "message",
    "before": "\"Load from SmartOrganizer/Settings/\" ++ (organizeAction = 0 ? \"01\" : \"02\") ++ \" automatically, choose a JSON stored elsewhere, or set up from scratch.\\n\\nYour first picker will be a preset list, not a source-folder picker.\"",
    "after": "\"Load from SmartOrganizer/Settings/\" ++ (organizeAction = 0 ? \"01 - Organize Files\" : \"02 - Move and Organize\") ++ \" automatically, choose a JSON stored elsewhere, or set up from scratch.\\n\\nYour first picker will be a preset list, not a source-folder picker.\""
  },
  {
    "id": "419",
    "field": "choiceTitles",
    "before": "[\"Saved presets in Settings/\" ++ (organizeAction = 0 ? \"01\" : \"02\"), \"Browse elsewhere for a JSON file\", \"Configure manually\"]",
    "after": "[\"Saved presets in Settings/\" ++ (organizeAction = 0 ? \"01 - Organize Files\" : \"02 - Move and Organize\"), \"Browse elsewhere for a JSON file\", \"Configure manually\"]"
  },
  {
    "id": "2",
    "field": "choiceDescriptions",
    "before": "[\"Sort within the selected source\", \"Choose another destination and processing scope\", \"Restore a previous sorting session\", \"Inspect history journals\", \"Saved setups and safety information\", \"Scan selected folder and subfolders; collect SHA-256-verified extra copies\"]",
    "after": "[\"Sort within the selected source\", \"Choose another destination and processing scope\", \"Restore a previous sorting session\", \"Inspect history journals\", \"Scan selected folder and subfolders; collect SHA-256-verified extra copies\"]"
  },
  {
    "id": "75",
    "field": "message",
    "before": "\"No history journals found at:\\n\" ++ historyFolder ++ \"\\n\\nChoose another mode, or select Legacy for older sessions saved before mode folders existed.\"",
    "after": "\"No history journals found at:\\n\" ++ historyFolder ++ \"\\n\\nChoose another mode. Older numeric History folders must be copied into the new named folders to display their journals. Select Legacy for unclassified older sessions.\""
  }
,
  {
  "id": "288",
  "field": "expression",
  "before": "#dupFiles > 5000",
  "after": "#dupFiles > 50000"
},
  {
  "id": "289",
  "field": "message",
  "before": "\"Scanned list has \" ++ #dupFiles ++ \" files. Limit is 5000. Choose a smaller folder. Nothing has moved.\"",
  "after": "\"Scanned list has \" ++ #dupFiles ++ \" files. Safety limit is 50000. Choose a smaller folder. Nothing has moved.\""
}
];
const model=toModel(new Uint8Array(sourceBytes));
const map=new Map(model.blocks.map(b=>[b.id,b]));
const changed=new Set<string>();
for(const c of changes){
  const b:Block|undefined=map.get(c.id);
  if(!b||obsolete.has(c.id))stop(`Unexpected missing field target #${c.id}`);
  if(fieldKind(b.typeId,c.field)!=='expression')stop(`Not an expression field: #${c.id}.${c.field}`);
  if(read(b.raw[c.field])!==c.before)stop(`Source differs at #${c.id}.${c.field}:\n${read(b.raw[c.field])}\nExpected:\n${c.before}`);
  b.raw[c.field]=parseExpression(c.after);
  changed.add(`${c.id}/${c.field}`);
}
const positive=model.connections.find(e=>e.from==='122'&&e.port==='onPositive');
const negative=model.connections.find(e=>e.from==='122'&&e.port==='onNegative');
if(!positive||!negative)stop('Missing home menu router connections.');
positive.to='364';
negative.to='474';
model.blocks=model.blocks.filter(b=>!obsolete.has(b.id));
model.connections=model.connections.filter(e=>!obsolete.has(e.from)&&!obsolete.has(e.to));
model.order=model.order.filter(id=>!obsolete.has(id));
// nextId remains unchanged; IDs must not be recycled.

function proof(candidate:typeof model,stage:string):void {
  audit(candidate,stage,471,647);
  const candidateMap=new Map(candidate.blocks.map(b=>[b.id,b]));
  for(const c of changes){
    const b=candidateMap.get(c.id);
    if(!b||read(b.raw[c.field])!==c.after)stop(`${stage}: changed field #${c.id}.${c.field} was lost.`);
  }
  const currentConnections=new Map(candidate.connections.map(e=>[`${e.from}/${e.port}`,e.to]));
  if(currentConnections.get('122/onPositive')!=='364'||currentConnections.get('122/onNegative')!=='474')
    stop(`${stage}: wrong home routing after export.`);
  // Restore only the authorized field edits, removed menu blocks, and routes.
  // The final serialized bytes must equal the original native input exactly.
  const restored=toModel(new Uint8Array(Buffer.from(fromModel(candidate))));
  const restoreMap=new Map(restored.blocks.map(b=>[b.id,b]));
  for(const c of changes){
    const b=restoreMap.get(c.id);const old=originalBlocks.get(c.id);
    if(!b||!old)stop(`Cannot restore #${c.id}`);
    b.raw[c.field]=old.raw[c.field];
  }
  restored.blocks=original.blocks.map(b=>obsolete.has(b.id)?b:restoreMap.get(b.id)!);
  const oldEdgeMap=new Map(restored.connections.map(e=>[`${e.from}/${e.port}`,e]));
  restored.connections=original.connections.map(e=>{
    if(obsolete.has(e.from))return e;
    const k=`${e.from}/${e.port}`;
    const c=oldEdgeMap.get(k);
    if(!c)stop(`${stage}: missing restored edge ${k}`);
    if(e.from==='122'){
      c.to=e.to;
    }else if(c.to!==e.to)stop(`${stage}: unauthorized connection change at ${k}`);
    return c;
  });
  restored.order=[...original.order];
  restored.nextId=original.nextId;
  if(!sourceBytes.equals(Buffer.from(fromModel(restored))))
    stop(`${stage}: reversing patch did not recover the source byte-for-byte.`);
}
proof(model,'Patched');
const outputBytes=Buffer.from(fromModel(model));
const reloaded=toModel(new Uint8Array(outputBytes));
proof(reloaded,'Native export/reimport');
if(!outputBytes.equals(Buffer.from(fromModel(reloaded))))
  stop('Output is not round-trip stable.');
writeFileSync(output,outputBytes,{flag:'wx'});
console.log('\nSUCCESS: '+output);
console.log('Home: 01 Organize, 02 Move, 03 Undo, 04 History, 05 Find Duplicates.');
console.log('01/02 collected-file cap: 50000 (previously 20000). Pending-folder cap unchanged at 5000.');
console.log('05 duplicate-list cap: 50000 (previously 5000).');
console.log('Named folders: Settings/ and History/ -> 01 - Organize Files, 02 - Move and Organize, 05 - Find Duplicates.');
console.log('Legacy numeric files must be COPIED into named folders after backup. No Android data was modified by builder.');
console.log('This is a TEST build; verify on Android before publishing to GitHub.');
