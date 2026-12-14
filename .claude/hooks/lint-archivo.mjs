// Hook PostToolUse (Edit, Write, MultiEdit): pasa oxlint por el archivo que el agente acaba de cambiar.
// Si hay errores o advertencias, se los devuelve al agente (código 2) para que los corrija antes de seguir:
// AGENTS.md §6.4 pide `npm run lint` sin errores ni advertencias.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const proyecto = process.env.CLAUDE_PROJECT_DIR || process.cwd()
let archivo
try {
  archivo = JSON.parse(readFileSync(0, 'utf8'))?.tool_input?.file_path
} catch {
  process.exit(0) // sin datos legibles: no se bloquea nada
}
if (!archivo || !/\.(tsx?|jsx?|mjs)$/.test(archivo)) process.exit(0)
const absoluto = path.resolve(proyecto, archivo)
const relativo = path.relative(proyecto, absoluto)
if (relativo.startsWith('..') || relativo.split(path.sep).includes('node_modules') || !existsSync(absoluto)) process.exit(0)

const oxlint = path.join(proyecto, 'node_modules', 'oxlint', 'bin', 'oxlint')
if (!existsSync(oxlint)) process.exit(0) // sin `npm install` todavía

const r = spawnSync(process.execPath, [oxlint, '--deny-warnings', relativo], { cwd: proyecto, encoding: 'utf8' })
if (r.status !== 0) {
  process.stderr.write(`oxlint encontró problemas en ${relativo}. Corrígelos antes de seguir:\n${r.stdout}${r.stderr}`)
  process.exit(2)
}
