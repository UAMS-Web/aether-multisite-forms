#!/usr/bin/env node
// What the synced emoji sweep (`.claude/skills/writing-comments/scripts/check-no-emoji.mjs`) leaves
// out and this repository still enforces: four code points outside the rule's class, over the same
// paths the synced sweep reads plus `.github/`, which earlier copies of it left out. The class
// itself, the decoding and the scan come from the skill, so nothing about them is restated here.

import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import { DIRECTORIES, FILES, sweepBuffer } from '../.claude/skills/writing-comments/scripts/check-no-emoji.mjs'
import { buildPattern, DEFAULT_RULE_PATH, extractGlyphClass, parseCodePointClass, runControlArms } from '../.claude/skills/writing-comments/scripts/glyphs.mjs'

export const EXTRA_CODE_POINTS = [0x2139, 0x203c, 0x2049, 0x3030]

/** The paths to sweep: the synced lists plus `.github`, each once, so a copy that already lists it does not report a finding twice. */
export function sweptPaths(directories, files) {
    return [...new Set([...directories, '.github', ...files])]
}

const SWEPT = sweptPaths(DIRECTORIES, FILES)
const SKIPPED = new Set(['.git', 'node_modules', 'vendor', 'worktrees'])

function filesUnder(path) {
    if (!existsSync(path)) return []
    if (!statSync(path).isDirectory()) return [path]

    return readdirSync(path)
        .filter((name) => !SKIPPED.has(name))
        .flatMap((name) => filesUnder(join(path, name)))
}

/** 0 clean, 1 findings, 2 the check could not see: a failed control or nothing to read. */
export function main({ root = process.cwd(), log = console.log, error = console.error } = {}) {
    const ranges = [
        ...parseCodePointClass(extractGlyphClass(readFileSync(DEFAULT_RULE_PATH, 'utf8'), DEFAULT_RULE_PATH)),
        ...EXTRA_CODE_POINTS.map((codePoint) => ({ lo: codePoint, hi: codePoint })),
    ]
    const pattern = buildPattern(ranges)
    const failures = runControlArms(ranges, pattern)
    const files = SWEPT.flatMap((name) => filesUnder(join(root, name)))

    log(`Files to sweep: ${files.length}`)
    if (failures.length > 0 || files.length === 0) {
        error(`cannot run: ${failures.join('; ') || `nothing to read under ${root}`}`)
        return 2
    }

    const findings = files.flatMap((file) => {
        const buffer = readFileSync(file)
        if (buffer.includes(0)) return []

        return sweepBuffer(buffer, pattern).map(({ line, codePoints }) => `${relative(root, file).split(sep).join('/')}:${line}: ${codePoints.join(' ')}`)
    })

    findings.forEach((finding) => error(`  ${finding}`))
    log(findings.length === 0 ? 'No glyphs found.' : 'Glyphs found; see .claude/rules/no-emoji-in-durable-records.md.')

    return findings.length === 0 ? 0 : 1
}

// Both sides resolved, so a checkout reached through a junction still runs the sweep.
if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
    process.exitCode = main()
}
