'use strict';
/*global describe, it */
const { execFileSync } = require('child_process');
const path = require('path');
const assert = require('assert');

const defaultsPath = path.resolve(__dirname, '../../lib/config/defaults');

// defaults are computed once on require, so read them in a fresh process
function tsExec(nodeOptions) {
  const env = Object.assign({}, process.env);
  delete env.NODE_OPTIONS;
  if (nodeOptions) {
    env.NODE_OPTIONS = nodeOptions;
  }
  const out = execFileSync(
    process.execPath,
    ['-e', `console.log(JSON.stringify(require(${JSON.stringify(defaultsPath)}).execMap.ts || null))`],
    { env }
  );
  return JSON.parse(out.toString());
}

function nativeSupport(nodeOptions) {
  const env = Object.assign({}, process.env, { NODE_OPTIONS: nodeOptions || '' });
  const out = execFileSync(
    process.execPath,
    ['-p', 'JSON.stringify(process.features.typescript)'],
    { env }
  ).toString().trim();
  return out === 'undefined' ? undefined : JSON.parse(out);
}

describe('typescript execMap default', () => {
  it('uses node when node supports typescript, otherwise ts-node', () => {
    const expected = nativeSupport() ? 'node' : 'ts-node';
    assert.strictEqual(tsExec(), expected);
  });

  it('falls back to ts-node when native support is turned off', function () {
    if (nativeSupport() === undefined) {
      // this node predates native typescript and the flag
      return this.skip();
    }
    const flag = '--no-experimental-strip-types';
    assert.strictEqual(nativeSupport(flag), false);
    assert.strictEqual(tsExec(flag), 'ts-node');
  });
});
