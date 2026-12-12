import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = name => readFileSync(new URL('../dist/' + name, import.meta.url), 'utf8');
test('게임 메뉴에서 원작자 이름과 메일, 출처 안내를 찾을 수 있다', () => {
  const menu = html('index.html').split('id="hud-panel"')[1].split('id="village-journal"')[0];
  assert.match(menu, /href="credits\.html"[^>]*>제작자 서아인<\/a>/);
  for (const page of [menu, html('credits.html')]) {
    assert.ok(page.includes('href="mailto:ainssam@ai.cne.go.kr">ainssam@ai.cne.go.kr</a>'));
  }
});
test('원작 표시 예시와 도름이 자산의 기존 고지가 함께 남는다', () => {
  const credits = html('credits.html');
  assert.ok(credits.includes('원작 도름마을 · 제작자 서아인'));
  assert.ok(credits.includes('도름이 © 아인T'));
  assert.ok(credits.includes('licenses/doreumi-assets.md'));
  assert.ok(credits.includes('licenses/doreumi-code.md'));
});
