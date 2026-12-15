import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * 修复 Remotion Studio 在中文路径下调用 fetch 时触发的报错：
 * "Failed to execute 'fetch' on 'Window': Failed to read the 'headers' property
 *  from 'RequestInit': String contains non ISO-8859-1 code point."
 *
 * 根因：Remotion Studio 的 callApi 会把包含项目绝对路径的 guard 对象通过
 * JSON.stringify(guard) 直接塞进 HTTP 请求头 `x-remotion-source-revision`，
 * 中文路径导致请求头含非 ISO-8859-1 字符被浏览器拒绝。
 * 修复：将非 ASCII 字符转义为标准 JSON Unicode 转义序列（\uXXXX），
 * 服务端 JSON.parse 无需改动即可无损还原。
 */
const studioDist = path.resolve('node_modules/@remotion/studio/dist');

const ASCII_JSON_EXPR =
  'JSON.stringify(guard).replace(/[\\u0080-\\uFFFF]/g, (c) => "\\\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))';

const targets = [];

const cjsCallApi = path.join(studioDist, 'components/call-api.js');
if (fs.existsSync(cjsCallApi)) {
  targets.push(cjsCallApi);
}

const esmDir = path.join(studioDist, 'esm');
if (fs.existsSync(esmDir)) {
  for (const file of fs.readdirSync(esmDir)) {
    if (file.endsWith('.mjs')) {
      targets.push(path.join(esmDir, file));
    }
  }
}

let patchedCount = 0;

for (const filePath of targets) {
  const original = fs.readFileSync(filePath, 'utf8');
  if (!original.includes('x-remotion-source-revision')) {
    continue;
  }
  if (original.includes('replace(/[\\u0080-\\uFFFF]/g')) {
    console.log(`[patch-remotion-studio-headers] already patched: ${path.relative(process.cwd(), filePath)}`);
    continue;
  }

  const updated = original.replace(
    /(['"]x-remotion-source-revision['"]\s*:\s*)JSON\.stringify\(guard\)/g,
    `$1${ASCII_JSON_EXPR}`,
  );

  if (updated !== original) {
    fs.writeFileSync(filePath, updated, 'utf8');
    patchedCount++;
    console.log(`[patch-remotion-studio-headers] patched: ${path.relative(process.cwd(), filePath)}`);
  }
}

if (patchedCount === 0) {
  console.log('[patch-remotion-studio-headers] no files needed patching.');
}

// Keep the native Studio file queue, change notifications and undo handling.
const studioRoutes = path.resolve('node_modules/@remotion/studio-server/dist/preview-server/routes');
const bridge = fileURLToPath(new URL('./linked-studio-props.cjs', import.meta.url));
const bridgeName = './gaotie-linked-studio-props.cjs';

function patchStudioRoute(file, edits) {
  const route = path.join(studioRoutes, file);
  const source = fs.readFileSync(route, 'utf8');
  if (source.includes(bridgeName)) return;

  let updated = source;
  for (const [before, after] of edits) {
    if (!updated.includes(before)) {
      throw new Error(`Studio save patch needs updating for ${file}`);
    }
    updated = updated.replace(before, after);
  }
  fs.writeFileSync(route, updated);
}

fs.copyFileSync(bridge, path.join(studioRoutes, bridgeName));
patchStudioRoute('can-update-default-props.js', [[
  '({ computeCanUpdateDefaultPropsFromContent: exports.computeCanUpdateDefaultPropsFromContent } = codemods_1.CodemodsInternals);',
  `exports.computeCanUpdateDefaultPropsFromContent = require('${bridgeName}').readLinkedProps;`,
]]);
patchStudioRoute('update-default-props.js', [
  [
    'const codemods_1 = require("@remotion/codemods");',
    `const { saveLinkedProps } = require('${bridgeName}');`,
  ],
  [
    'const result = (0, codemods_1.setCompositionDefaultProps)({',
    'const { result, rebuild } = saveLinkedProps({',
  ],
  [
    'const { logLine } = result;',
    'const { logLine } = result;\n            if (result.changes.length === 0) return { success: true };',
  ],
  ['suppressHmrOnFileRestore: true,', 'suppressHmrOnFileRestore: !rebuild,'],
  [
    '(0, watch_ignore_next_change_1.suppressBundlerUpdateForFile)(compositionFile);',
    'if (!rebuild) (0, watch_ignore_next_change_1.suppressBundlerUpdateForFile)(compositionFile);',
  ],
]);
