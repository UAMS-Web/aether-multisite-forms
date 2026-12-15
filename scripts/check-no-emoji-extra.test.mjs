import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

import { main, sweptPaths } from './check-no-emoji-extra.mjs'

const roots = []

function sweep(path, text) {
    const root = mkdtempSync(join(tmpdir(), 'no-emoji-extra-'))
    roots.push(root)
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)

    const errors = []
    const status = main({ root, log: () => {}, error: (line) => errors.push(line) })

    return { status, errors }
}

afterEach(() => roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true })))

describe('the sweep of what the synced emoji check leaves out', () => {
    it('reports a glyph in a file under .github', () => {
        const { status, errors } = sweep('.github/ISSUE_TEMPLATE/bug.md', `ok\nrocket ${String.fromCodePoint(0x1f680)}\n`)

        expect(status).toBe(1)
        expect(errors).toEqual(['  .github/ISSUE_TEMPLATE/bug.md:2: U+1F680'])
    })

    it('reports a code point outside the class of the rule', () => {
        const { status, errors } = sweep('docs/page.md', `note ${String.fromCodePoint(0x2139)}\n`)

        expect(status).toBe(1)
        expect(errors).toEqual(['  docs/page.md:1: U+2139'])
    })

    it('lists .github once whether or not the synced directories already name it', () => {
        expect(sweptPaths(['.claude', 'docs'], ['README.md'])).toEqual(['.claude', 'docs', '.github', 'README.md'])
        expect(sweptPaths(['.claude', 'docs', '.github'], ['README.md'])).toEqual(['.claude', 'docs', '.github', 'README.md'])
    })

    it('passes clean text', () => {
        expect(sweep('.github/workflows/ci.yml', 'name: CI\n').status).toBe(0)
    })

    it('does not report a clean run when there is nothing to read', () => {
        expect(sweep('elsewhere/page.md', 'text\n').status).toBe(2)
    })
})
