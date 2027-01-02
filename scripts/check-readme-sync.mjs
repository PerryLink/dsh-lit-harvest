#!/usr/bin/env node
// Explicit 11-language README sync gate (excluding legacy README-zh.md).
// Verifies 11 standard hyphenated READMEs, section-count parity, install command
// parity, configuration key parity, and the canonical 11-language switcher.
// Read-only; zero third-party dependencies.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const EXPECTED_READMES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]

const CANONICAL_SWITCHER =
  '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)'

const CONFIG_HEADING_RE =
  /^##\s+(?:Configuration|Config|Configuración|Configuração|配置|配置项|配置说明|設定|설정|कॉन्फ़िगरेशन|कॉन्फ़िगर|Konfiguration|Конфигурация|Настройка)(?:\s|$)/iu
const SEPARATOR_ROW_RE = /^\|\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/u
const INSTALL_RE = /\b(?:dsh|dsh1024)\s+plugin\s+(?:--profile\s+\S+\s+add|install)\s+[^\r\n`"|)]+/gu

const HEADER_CELLS = new Set([
  'key', 'flag', 'option', 'name', 'setting', 'field', 'parameter', 'param', 'env', 'variable', 'property',
  '键', '配置键', '配置项', '参数', '选项', '字段', '属性', '名称', '变量',
  '鍵', '設定鍵', '設定項', '參數', '選項', '欄位', '名稱',
  'キー', '設定', 'パラメータ', '名前',
  '키', '설정', '옵션', '매개변수', '이름',
  'clave', 'opción', 'opcion', 'nombre', 'parámetro', 'parametro', 'campo', 'configuración', 'configuracion', 'ajuste',
  'chave', 'opção', 'opcao', 'nome', 'parâmetro', 'parametro', 'configuração', 'configuracao',
  'clé', 'cle', 'nom', 'paramètre', 'parametre',
  'schlüssel', 'schluessel', 'einstellung',
  'ключ', 'параметр', 'настройка', 'имя',
  'कुंजी', 'विकल्प', 'नाम', 'पैरामीटर', 'फ़ील्ड', 'सेटिंग',
])

const sectionCount = (text) => (text.match(/^## /gmu) ?? []).length

const extractInstallCommands = (text) => {
  const matches = text.match(INSTALL_RE) ?? []
  return [...new Set(matches.map((m) => m.replace(/\s+#.*$/u, '').trim()).filter(Boolean))]
}

const extractConfigSection = (text) => {
  const lines = text.split(/\r?\n/u)
  const start = lines.findIndex((line) => CONFIG_HEADING_RE.test(line.trim()))
  if (start === -1) return null
  const end = lines.findIndex((line, idx) => idx > start && /^##\s+/u.test(line))
  return lines.slice(start + 1, end === -1 ? undefined : end)
}

const extractTableKeys = (sectionLines) => {
  const keys = []
  let hasTable = false
  for (let i = 0; i < sectionLines.length; i++) {
    const line = sectionLines[i].trim()
    if (!line.startsWith('|')) continue
    const nextLine = (sectionLines[i + 1] ?? '').trim()
    if (SEPARATOR_ROW_RE.test(nextLine)) {
      hasTable = true
      i++
      continue
    }
    if (SEPARATOR_ROW_RE.test(line)) continue
    hasTable = true
    const cells = line.split('|').map((cell) => cell.trim())
    const rawKey = cells[1]
    if (!rawKey || /^[\s:-]+$/u.test(rawKey)) continue
    const normalized = rawKey.replace(/[*_`]/gu, '').trim().toLowerCase()
    if (HEADER_CELLS.has(normalized)) continue
    const tokens = [...rawKey.matchAll(/`([^`]+)`/gu)].map((m) => m[1].trim()).filter(Boolean)
    if (tokens.length > 0) keys.push(...tokens)
    else keys.push(rawKey.replace(/[*_]/gu, '').trim())
  }
  return { hasTable, keys: [...new Set(keys)] }
}

const extractProseConfigKeys = (sectionLines) => {
  const keys = []
  let inFence = false
  for (const rawLine of sectionLines) {
    const line = rawLine.trim()
    if (line.startsWith('```')) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    if (!/^[-*]\s+/u.test(line)) continue
    const firstToken = line.match(/^[-*]\s+`([a-zA-Z0-9_.-]+)`/u)
    if (firstToken) keys.push(firstToken[1])
  }
  return [...new Set(keys)]
}

const failures = []
const contents = new Map()

for (const file of EXPECTED_READMES) {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    continue
  }
  const text = readFileSync(filePath, 'utf8')
  if (text.trim() === '') {
    failures.push(`${file} is empty`)
    continue
  }
  contents.set(file, text)
}

const sourceText = contents.get('README.md')
if (!sourceText) {
  console.error('readme-sync failed:')
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}

const expectedSections = sectionCount(sourceText)
const expectedInstalls = extractInstallCommands(sourceText)
const sourceConfigLines = extractConfigSection(sourceText)
const sourceTable = sourceConfigLines ? extractTableKeys(sourceConfigLines) : { hasTable: false, keys: [] }
const sourceProseKeys = !sourceTable.hasTable && sourceConfigLines ? extractProseConfigKeys(sourceConfigLines) : []
const expectedKeys = sourceTable.hasTable ? sourceTable.keys : sourceProseKeys

for (const file of EXPECTED_READMES) {
  const text = contents.get(file)
  if (!text) continue

  const count = sectionCount(text)
  if (count !== expectedSections) {
    failures.push(`${file}: ${count} '## ' sections, expected ${expectedSections}`)
  }

  for (const cmd of expectedInstalls) {
    if (!text.includes(cmd)) {
      failures.push(`${file}: missing install command "${cmd}"`)
    }
  }

  if (expectedKeys.length > 0) {
    const fileConfigLines = extractConfigSection(text)
    const fileTable = fileConfigLines ? extractTableKeys(fileConfigLines) : { hasTable: false, keys: [] }
    if (sourceTable.hasTable && fileTable.hasTable) {
      const targetSet = new Set(fileTable.keys)
      for (const key of expectedKeys) {
        if (!targetSet.has(key)) {
          failures.push(`${file}: missing config table key "${key}"`)
        }
      }
    } else {
      for (const key of expectedKeys) {
        if (!text.includes(`\`${key}\``) && !text.includes(key)) {
          failures.push(`${file}: missing config key "${key}"`)
        }
      }
    }
  }

  if (!text.includes(CANONICAL_SWITCHER)) {
    failures.push(`${file}: missing canonical 11-language switcher`)
  }
}

if (failures.length > 0) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}

const installSummary = expectedInstalls.length > 0 ? `${expectedInstalls.length} install command(s)` : 'install command N/A'
console.log(
  `readme-sync: all ${EXPECTED_READMES.length} READMEs (${EXPECTED_READMES.join(', ')}) share ${expectedSections} sections, ${installSummary}, ${expectedKeys.length} config key(s), and the canonical 11-language switcher`,
)
