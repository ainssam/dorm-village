import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = name => readFileSync(new URL('../dist/' + name, import.meta.url), 'utf8');
test('게임 메뉴에서 원작자 이름과 메일, 출처 안내를 찾을 수 있다', () => {
  const menu = html('index.html').split('id="hud-panel"')[1].split('id="village-journal"')[0];
  assert.match(menu, /href="credits\.html"[^>]*>원작자 서아인<\/a>/);
  for (const page of [menu, html('credits.html')]) {
    assert.ok(page.includes('href="mailto:ainssam@ai.cne.go.kr">ainssam@ai.cne.go.kr</a>'));
  }
});
test('원작 표시 예시와 도름이 자산의 기존 고지가 함께 남는다', () => {
  const credits = html('credits.html');
  assert.ok(credits.includes('도름마을 원작자 서아인'));
  assert.ok(credits.includes('도름이 © 아인T'));
  assert.ok(credits.includes('licenses/doreumi-assets.md'));
  assert.ok(credits.includes('licenses/doreumi-code.md'));
});

test('게임 내 표시 의무와 비상업·사전 허락 조건을 공개하고 라이선스 전문을 연결한다', () => {
  const credits = html('credits.html');
  const path = 'licenses/dorm-village.txt';
  assert.ok(html('index.html').includes('<link rel="license" href="' + path + '">'));
  assert.ok(credits.includes('href="' + path + '"'));
  for (const term of ['비상업적 목적', '명시적인 허락', '원작자 서아인', 'README']) {
    assert.ok(credits.includes(term), term);
    assert.ok(html(path).includes(term), term);
  }
  assert.ok(html(path).includes('게임 안에 다음 문구를 한글로 그대로 표시해야 합니다.'));
  assert.ok(html(path).includes('기존에 유효하게 부여된 이용 권한'));
  assert.equal(html(path), readFileSync(new URL('../LICENSE.md', import.meta.url), 'utf8'));
});
