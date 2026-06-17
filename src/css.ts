import type { CSSProperties } from 'react'

/**
 * Parse a plain CSS declaration string (as authored in the original design
 * prototype's inline `style="..."` attributes) into a React style object.
 *
 * The design medium was HTML/CSS where every element carried a string style.
 * Recreating those strings verbatim — and parsing them here — keeps the build
 * pixel-faithful to the source instead of hand-translating hundreds of
 * declarations into camelCased objects.
 *
 * Declarations are split on `;` (so commas inside gradients, font stacks,
 * box-shadows and rgba() values are preserved) and each declaration on its
 * first `:` only.
 */
export function css(decls: string): CSSProperties {
  const out: Record<string, string> = {}
  for (const raw of decls.split(';')) {
    const decl = raw.trim()
    if (!decl) continue
    const i = decl.indexOf(':')
    if (i === -1) continue
    const prop = decl.slice(0, i).trim()
    const value = decl.slice(i + 1).trim()
    if (!prop) continue
    out[toCamel(prop)] = value
  }
  return out as CSSProperties
}

function toCamel(prop: string): string {
  // `-webkit-foo` -> `WebkitFoo`, `font-family` -> `fontFamily`
  const camel = prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
  return prop.startsWith('-') ? camel.charAt(0).toUpperCase() + camel.slice(1) : camel
}
