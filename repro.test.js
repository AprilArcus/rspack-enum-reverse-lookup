import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import test from 'node:test'
import { promisify } from 'node:util'
import { rspack } from '@rspack/core'

const build = promisify(rspack)

async function checkReverseLookup(exportedEnum) {
  const stats = await build({
    mode: 'production',
    entry: './src/index.ts',
    module: {
      rules: [
        {
          test: /\.ts$/,
          loader: 'builtin:swc-loader',
          options: { detectSyntax: 'auto', collectTypeScriptInfo: { exportedEnum } },
        },
      ],
    },
  })

  assert.ok(!stats.hasErrors(), stats.toString({ all: false, errors: true }))
  const output = execFileSync(process.execPath, ['dist/main.js'], { encoding: 'utf8' })
  assert.equal(output.trim(), 'Blue')
}

test('Color[2] returns Blue with enum collection disabled', () => checkReverseLookup(false))
test('Color[2] returns Blue with enum collection enabled', () => checkReverseLookup(true))
