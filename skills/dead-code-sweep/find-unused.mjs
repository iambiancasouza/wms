// Varredura de código sem uso. Só lê arquivos e imprime um relatório

import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const toRel = file => path.relative(root, file).split(path.sep).join('/')
const exists = file => fs.existsSync(file) && fs.statSync(file).isFile()
const read = file => fs.readFileSync(file, 'utf8')
const endsWithAny = (text, endings) => endings.some(ending => text.endsWith(ending))

const linesOf = text =>
  text.split('\n').map(line => (line.endsWith('\r') ? line.slice(0, -1) : line))

function walk(dir, filter, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name)
    if (fs.statSync(full).isDirectory()) walk(full, filter, out)
    else if (filter(name)) out.push(full)
  }
  return out
}

// ---- Leitura de texto, letra por letra -------------------------------------

// Letra, número, "_" ou "$": caracteres que podem fazer parte de um nome
function isNameChar(char) {
  if (!char) return false
  const isLetter = char.toLowerCase() !== char.toUpperCase()
  const isDigit = char >= '0' && char <= '9'
  return isLetter || isDigit || char === '_' || char === '$'
}

function skipSpaces(text, index) {
  while (index < text.length && text[index].trim() === '') index++
  return index
}

// Lê o nome que começa em `index` (ex.: "getAge" em "getAge(")
function readName(text, index) {
  let end = index
  while (isNameChar(text[end])) end++
  return { name: text.slice(index, end), end }
}

// Posições onde `word` aparece como palavra inteira ("Product" não conta
// dentro de "ProductCard")
function findWord(text, word) {
  const positions = []
  let index = text.indexOf(word)
  while (index !== -1) {
    const before = text[index - 1]
    const after = text[index + word.length]
    if (!isNameChar(before) && !isNameChar(after)) positions.push(index)
    index = text.indexOf(word, index + word.length)
  }
  return positions
}

const hasWord = (text, word) => findWord(text, word).length > 0
const countWord = (text, word) => findWord(text, word).length

// Caminhos importados: o texto entre aspas depois de `from`, `import` ou `import(`
function findImports(text) {
  const imports = []
  for (const keyword of ['from', 'import']) {
    for (const position of findWord(text, keyword)) {
      let index = skipSpaces(text, position + keyword.length)
      if (text[index] === '(') index = skipSpaces(text, index + 1)
      const quote = text[index]
      if (quote !== "'" && quote !== '"') continue
      const close = text.indexOf(quote, index + 1)
      if (close !== -1) imports.push(text.slice(index + 1, close))
    }
  }
  return imports
}

// Nomes exportados: `export [default] [async] function|const|type|... Nome`
const EXPORT_MODIFIERS = new Set(['default', 'declare', 'abstract', 'async'])
const EXPORT_KINDS = new Set(['function', 'const', 'let', 'var', 'type', 'interface', 'class', 'enum'])

function findExports(text) {
  const exports = []
  for (const position of findWord(text, 'export')) {
    let index = position + 'export'.length
    let isDefault = false
    let word = ''

    // Pula os modificadores até chegar ao tipo (function, const…)
    do {
      index = skipSpaces(text, index)
      ;({ name: word, end: index } = readName(text, index))
      if (word === 'default') isDefault = true
    } while (EXPORT_MODIFIERS.has(word))

    if (!EXPORT_KINDS.has(word)) continue // ex.: `export { a, b }`
    index = skipSpaces(text, index)
    if (text[index] === '*') index = skipSpaces(text, index + 1) // function*
    const { name } = readName(text, index)
    if (name) exports.push({ name, isDefault })
  }
  return exports
}

// ---- Arquivos do projeto ----------------------------------------------------

// Arquivos analisados e arquivos que só "usam" (configurações)
const codeFiles = [
  ...walk(path.join(root, 'src'), name => endsWithAny(name, ['.ts', '.tsx'])),
  path.join(root, 'middleware.ts')
].filter(exists)
const configFiles = [
  'next.config.mjs',
  'tailwind.config.ts',
  'postcss.config.mjs',
  'eslint.config.mjs',
  'vitest.config.mts'
]
  .map(file => path.join(root, file))
  .filter(exists)
const allFiles = [...codeFiles, ...configFiles]
const source = Object.fromEntries(allFiles.map(file => [file, read(file)]))

const isTest = file => endsWithAny(file, ['.test.ts', '.test.tsx'])

// Arquivos que o Next.js carrega sozinho, sem import
const NEXT_ENTRY_NAMES = new Set([
  'page', 'layout', 'loading', 'error', 'not-found', 'template', 'default',
  'route', 'manifest', 'robots', 'sitemap', 'opengraph-image', 'icon'
])
function isNextEntry(rel) {
  if (rel === 'middleware.ts') return true
  if (!rel.startsWith('src/app/') || !endsWithAny(rel, ['.ts', '.tsx'])) return false
  const fileName = path.posix.basename(rel)
  return NEXT_ENTRY_NAMES.has(fileName.slice(0, fileName.lastIndexOf('.')))
}

// Exports que o Next.js lê sozinho nos arquivos acima
const NEXT_EXPORTS = new Set([
  'metadata', 'viewport', 'generateMetadata', 'generateStaticParams',
  'GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS',
  'config', 'middleware', 'maxDuration', 'dynamic', 'revalidate', 'runtime'
])

// Gerado pelo Supabase
const GENERATED = new Set(['src/types/database.types.ts'])

// Escopo do relatório: arquivos passados na linha de comando, ou todos
const scopeArgs = process.argv.slice(2).map(arg => path.resolve(root, arg))
const inScope = file => scopeArgs.length === 0 || scopeArgs.includes(file)

// ---- Imports: quem importa quem ---------------------------------------------

function resolveImport(fromFile, spec) {
  let base
  if (spec.startsWith('@/')) base = path.join(root, 'src', spec.slice(2))
  else if (spec.startsWith('.')) base = path.resolve(path.dirname(fromFile), spec)
  else return null
  const candidates = [
    base,
    ...['.ts', '.tsx', '.mts', '.mjs', '.js'].map(ext => base + ext),
    ...['index.ts', 'index.tsx'].map(index => path.join(base, index))
  ]
  return candidates.find(exists) ?? null
}

// Nome do pacote: "date-fns/locale" -> "date-fns", "@supabase/ssr" -> "@supabase/ssr"
function packageName(spec) {
  const parts = spec.split('/')
  return spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
}

const importedBy = new Map(codeFiles.map(file => [file, new Set()]))
const packageImports = new Set()

for (const file of allFiles) {
  for (const spec of findImports(source[file])) {
    const target = resolveImport(file, spec)
    if (target && importedBy.has(target)) importedBy.get(target).add(file)
    if (!spec.startsWith('.') && !spec.startsWith('@/')) packageImports.add(packageName(spec))
  }
}

const report = []
const section = (title, lines) => {
  if (lines.length) report.push(`\n## ${title}\n${lines.map(line => `- ${line}`).join('\n')}`)
}

// ---- Arquivos sem uso ----

const unusedFiles = []
const testOnlyFiles = []
for (const file of codeFiles) {
  const rel = toRel(file)
  if (isNextEntry(rel) || isTest(file) || GENERATED.has(rel) || !inScope(file)) continue
  const importers = [...importedBy.get(file)]
  if (importers.length === 0) unusedFiles.push(rel)
  else if (importers.every(isTest)) testOnlyFiles.push(rel)
}
section('Arquivos que ninguém importa', unusedFiles)
section('Arquivos importados só por testes', testOnlyFiles)

// ---- Exports sem uso fora do próprio arquivo ----

const unusedExports = []
for (const file of codeFiles) {
  const rel = toRel(file)
  if (isTest(file) || GENERATED.has(rel) || !inScope(file)) continue
  for (const { name, isDefault } of findExports(source[file])) {
    if (isNextEntry(rel) && (isDefault || NEXT_EXPORTS.has(name))) continue
    const users = allFiles.filter(other => other !== file && hasWord(source[other], name))
    const internalUses = countWord(source[file], name) - 1
    if (users.length === 0) {
      unusedExports.push(
        internalUses > 0
          ? `${rel} → ${name} (usado só no próprio arquivo: tirar o export)`
          : `${rel} → ${name} (sem nenhum uso: apagar)`
      )
    } else if (users.every(isTest)) {
      unusedExports.push(`${rel} → ${name} (usado só em testes)`)
    }
  }
}
section('Exports sem uso fora do próprio arquivo', unusedExports)

// As checagens abaixo valem para o projeto inteiro
if (scopeArgs.length === 0) {
  // ---- Dependências ---------------------------------------------------------
  const pkg = JSON.parse(read(path.join(root, 'package.json')))
  // Usadas sem import: tipos, ferramentas de linha de comando e plugins de config
  const IMPLICIT = new Set(['typescript', 'tailwindcss', 'postcss', 'autoprefixer', 'next', 'react-dom'])
  const isImplicit = dep => IMPLICIT.has(dep) || dep.startsWith('@types/') || dep.startsWith('eslint')
  const configText = configFiles.map(file => source[file]).join('\n')
  const unusedDeps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).filter(
    dep => !isImplicit(dep) && !packageImports.has(dep) && !configText.includes(dep)
  )
  section('Dependências do package.json que nada importa', unusedDeps)

  // ---- Classes CSS ----------------------------------------------------------
  // Linhas do globals.css que começam com ".nome-da-classe"
  const cssFile = path.join(root, 'src/app/globals.css')
  if (exists(cssFile)) {
    const classes = new Set()
    for (const line of linesOf(read(cssFile))) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('.')) continue
      let end = 1
      while (isNameChar(trimmed[end]) || trimmed[end] === '-') end++
      const name = trimmed.slice(1, end)
      if (name && !(name[0] >= '0' && name[0] <= '9')) classes.add(name)
    }
    const code = codeFiles.map(file => source[file]).join('\n')
    section(
      'Classes do globals.css que nenhum componente usa',
      [...classes].filter(name => !code.includes(name)).map(name => `.${name}`)
    )
  }

  // ---- Arquivos de public/ --------------------------------------------------
  const publicDir = path.join(root, 'public')
  const publicText = [
    ...codeFiles.map(file => source[file]),
    ...walk(publicDir, name => endsWithAny(name, ['.js', '.html', '.css', '.json', '.webmanifest'])).map(read)
  ].join('\n')
  section(
    'Arquivos de public/ sem referência no código',
    walk(publicDir, () => true)
      .map(file => path.relative(publicDir, file).split(path.sep).join('/'))
      .filter(rel => !publicText.includes(path.posix.basename(rel)))
  )
}

// ---- Comentários para revisar ----------------------------------------------
const COMMENT_STARTS = ['//', '/*', '{/*']
const IGNORED_IN_COMMENTS = ['eslint-disable', '@ts-', 'http://', 'https://']

// Linha de comentário (// ..., /* ..., {/* ..., * dentro de bloco) ou com
// comentário no fim (código // comentário)
function isCommentLine(line) {
  const trimmed = line.trim()
  const startsAsComment =
    COMMENT_STARTS.some(start => trimmed.startsWith(start)) ||
    (trimmed.startsWith('*') && !trimmed.startsWith('*/'))
  return startsAsComment || line.includes(' // ')
}

const commentFiles = scopeArgs.length ? scopeArgs.filter(exists) : []
for (const file of commentFiles) {
  const lines = linesOf(read(file))
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => isCommentLine(line))
    .filter(({ line }) => !IGNORED_IN_COMMENTS.some(ignored => line.includes(ignored)))
    .map(({ line, number }) => `${number}: ${line.trim()}`)
  section(`Comentários em ${toRel(file)}`, lines)
}

console.log(report.length ? report.join('\n') : 'Nada encontrado.')
