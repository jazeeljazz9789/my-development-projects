const Module = require('module');
const path = require('path');

const originalResolveFilename = Module._resolveFilename;
const compiledSrcRoot = path.resolve(__dirname, '../.test-build/src');

Module._resolveFilename = function (request, parent, isMain, options) {
  if (typeof request === 'string' && request.startsWith('@/')) {
    const resolvedTarget = path.join(compiledSrcRoot, request.slice(2));
    return originalResolveFilename.call(this, resolvedTarget, parent, isMain, options);
  }
  return originalResolveFilename.call(this, request, parent, isMain, options);
};
