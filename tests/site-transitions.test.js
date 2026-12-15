import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasPendingPreloader, isCurtainRoute, isHomePath } from '../src/transition-routes.js';

test('home and curtain routes match homepage, blog, and gallery paths cleanly', () => {
  for (const path of ['/', '/index', '/index.php', '/index.php/']) {
    assert.equal(isHomePath(path), true, path);
  }
  assert.equal(isHomePath('/gallery'), false);
  assert.equal(isHomePath('/rhinoplasty-surgery-in-bangalore'), false);

  for (const path of ['/gallery', '/blogs', '/blog.php', '/blog/rhinoplasty-surgery-guide', '/before-after', '/before-after.php']) {
    assert.equal(isCurtainRoute(path), true, path);
  }
  for (const path of ['/', '/procedures', '/contact', '/rhinoplasty-surgery-in-bangalore']) {
    assert.equal(isCurtainRoute(path), false, path);
  }
  assert.equal(hasPendingPreloader(false, '/'), false);
});
