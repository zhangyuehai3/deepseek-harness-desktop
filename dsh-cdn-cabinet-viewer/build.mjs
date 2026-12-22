import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'

const require = createRequire('/Users/zhangmaomao/jinshi/deepseek-harness-desktop/dsh-plugin-desktop/vendor/dsh-toolbox/package.json')
const { build } = require('esbuild')

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))

await build({
  entryPoints: ['src/client/index.tsx'],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: ['es2020'],
  charset: 'utf8',
  outfile: 'lib/client.js',
  jsx: 'automatic',
  external: [
    'react',
    'react-dom',
    'react-dom/client',
    '@deepseek-ai/dsh-client-ui-primitives',
    '@deepseek-ai/dsh-client-ui-slots',
  ],
  banner: {
    js: `window.__ModuleLoader__.load({ id: ${JSON.stringify(pkg.name)}, factory: (require) => { var module = { exports: {} }; var exports = module.exports;`,
  },
  footer: {
    js: 'return module.exports; } });',
  },
  sourcemap: true,
  logLevel: 'info',
})

console.log('dsh-cdn-cabinet-viewer: bundled client to lib/client.js')
