// Hook PreToolUse (Bash): antes de abrir un pull request desde una rama spec/NN-slug, comprueba que la spec
// tenga escrita la revisión adversarial (AGENTS.md §6.5). Si falta, bloquea el comando (código 2) y dice qué hacer.
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

let comando = ''
try {
  comando = JSON.parse(readFileSync(0, 'utf8'))?.tool_input?.command ?? ''
} catch {
  process.exit(0)
}
const abrePr = /\bgh\s+pr\s+create\b/.test(comando) ||
  (/\bgh\s+api\b/.test(comando) && /\/pulls\b/.test(comando) && /\bhead=/.test(comando))
if (!abrePr) process.exit(0)

const proyecto = process.env.CLAUDE_PROJECT_DIR || process.cwd()
let rama = ''
try {
  rama = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: proyecto, encoding: 'utf8' }).trim()
} catch {
  process.exit(0)
}
const numero = /^spec\/(\d{2})-/.exec(rama)?.[1]
if (!numero) process.exit(0) // ramas de docs o del harness no llevan spec

const carpeta = path.join(proyecto, 'docs', 'specs')
const archivo = readdirSync(carpeta).find((f) => f.startsWith(`${numero}-`) && f.endsWith('.md'))
const falta = (motivo) => {
  process.stderr.write(`No se abre el PR de ${rama}: ${motivo}\nPide la revisión al agente revisor-adversarial y anota sus hallazgos en la spec (paso /cerrar-spec).\n`)
  process.exit(2)
}
if (!archivo) falta(`no existe docs/specs/${numero}-….md.`)
const texto = readFileSync(path.join(carpeta, archivo), 'utf8')
const linea = texto.split('\n').find((l) => /revisi[oó]n adversarial/i.test(l) && !l.trim().startsWith('|'))
if (!linea || /<resumen|se completa/i.test(linea)) falta(`la spec ${archivo} no tiene escrita la revisión adversarial.`)
