# Rspack rejects numeric reverse lookups on imported TypeScript enums

## Reproduce

```sh
npm ci
npm test
```

Tested on Linux with Node 22.23.5 and npm 10.9.9. The lockfile pins
`@rspack/core` 2.3.7. The same failure occurs on 2.2.9.

## Expected

Both production builds should succeed and print `Blue`. TypeScript
[numeric enums support reverse mappings](https://www.typescriptlang.org/docs/handbook/enums.html#reverse-mappings),
so `Color[2]` returns the name of the member whose value is 2.

```ts
// src/color.ts
export enum Color {
  Red = 1,
  Blue = 2,
}
```

```ts
// src/index.ts
import { Color } from './color.ts'

console.log(Color[2])
```

## Actual

The two tests use the same input and a single `builtin:swc-loader` rule.
With `collectTypeScriptInfo.exportedEnum` set to `false`, the test builds
and runs the bundle and verifies that it prints `Blue`. Setting only that
option to `true` causes the build to fail during linking.

```text
ESModulesLinkingError: export 'Color'.'2' (imported as 'Color') was not found in './color.ts' (possible exports: Blue, Red)
```

Changing `Color[2]` to `Color[Color.Blue]` makes both tests pass on both
versions, even though `Color.Blue` evaluates to the same number.

Related report: [web-infra-dev/rspack#12293](https://github.com/web-infra-dev/rspack/issues/12293).
