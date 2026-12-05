import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const code = ts.transpileModule(readFileSync(new URL('./document-icon.tsx', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext, jsx: ts.JsxEmit.ReactJSX },
}).outputText.replaceAll('"react/jsx-runtime"', JSON.stringify(import.meta.resolve('react/jsx-runtime')));
const { NativeDocumentIcon } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const render = icon => renderToStaticMarkup(createElement(NativeDocumentIcon, { icon, size: 40, className: 'okf-document-icon' }));

test('document defaults follow the host SVG choice or configured file emoji without an invented default', () => {
  globalThis.window = { siyuan: { config: { fileTree: { useSVGDefaultIcon: true } }, storage: { 'local-images': { file: '1f4c4' } } } };
  assert.match(render(undefined), /<use href="#iconFile"/);
  assert.match(render(''), /<use href="#iconFile"/);
  window.siyuan.config.fileTree.useSVGDefaultIcon = false;
  assert.ok(render(undefined).includes('📄'));
  window.siyuan.storage['local-images'].file = '1f680';
  assert.ok(render('').includes('🚀'));
  window.siyuan.storage['local-images'].file = 'custom/default.svg';
  assert.match(render(''), /src="\/emojis\/custom\/default.svg"/);
  window.siyuan.storage['local-images'].file = '';
  assert.equal(render(undefined), '');
});

test('native emoji sequences, uploaded names and dynamic values render at card size independently of host defaults', () => {
  assert.ok(render('1f469-200d-1f4bb').includes('👩‍💻'));
  const custom = render('folder/uploaded.png');
  assert.match(custom, /src="\/emojis\/folder\/uploaded.png"/);
  assert.match(custom, /width:40px;height:40px/);
  assert.match(render('api/icon/getDynamicIcon?type=1&amp;color=red'), /src="api\/icon\/getDynamicIcon\?type=1&amp;color=red"/);
  assert.match(render('https://example.org/icon.png'), /referrerPolicy="no-referrer"/i);
  assert.equal(render('javascript:alert(1)'), '');
  assert.equal(render('//example.org/icon.png'), '');
});
