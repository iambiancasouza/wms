// Servidor de desenvolvimento em https no IP da rede local (ex.:
// https://192.168.0.3:3000), para testar no celular o que só funciona em página
// segura, como a câmera do scanner.
//
// Na primeira vez cria, na pasta certificates/ (fora do Git):
// - uma autoridade certificadora (CA) só deste computador, limitada a IPs de
//   rede local e a localhost: mesmo instalada no celular, não vale para sites
//   da internet;
// - um certificado para o IP atual, assinado por ela.
// O celular precisa confiar na CA uma vez. O script serve o arquivo em
// http://<ip>:3001/wms-dev-ca.crt para baixar pelo navegador do celular.
//
// Uso: npm run dev:https            (descobre o IP sozinho)
//      DEV_HOST=192.168.0.3 npm run dev:https
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { join } from 'node:path'

const PORT = Number(process.env.PORT ?? 3000)
const CA_PORT = 3001
const DIR = 'certificates'
const CA_KEY = join(DIR, 'wms-dev-ca-key.pem')
const CA_CERT = join(DIR, 'wms-dev-ca.pem')

const PRIVATE_IP = /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/

// IPv4 da rede local; 192.168.x primeiro (Wi-Fi de casa), antes de adaptadores
// virtuais (WSL, Docker) que costumam usar 172.x
function findLanAddress() {
  const addresses = Object.values(networkInterfaces())
    .flat()
    .filter(item => item && item.family === 'IPv4' && !item.internal)
    .map(item => item.address)
    .filter(address => PRIVATE_IP.test(address))

  return (
    addresses.find(address => address.startsWith('192.168.')) ??
    addresses.find(address => address.startsWith('10.')) ??
    addresses[0]
  )
}

// openssl do PATH ou, no Windows, o que vem com o Git
function findOpenssl() {
  const candidates = ['openssl', 'C:\\Program Files\\Git\\usr\\bin\\openssl.exe']
  const found = candidates.find(command => !spawnSync(command, ['version']).error)
  if (!found) {
    console.error('openssl não encontrado. Instale o Git for Windows ou o OpenSSL.')
    process.exit(1)
  }
  return found
}

function run(openssl, args) {
  const result = spawnSync(openssl, args, { encoding: 'utf8' })
  if (result.status !== 0) {
    console.error(result.stderr || result.error)
    process.exit(1)
  }
}

function createCa(openssl) {
  const config = join(DIR, 'ca.cnf')
  writeFileSync(
    config,
    `[req]
distinguished_name = dn
prompt = no
x509_extensions = ext

[dn]
CN = WMS dev (somente rede local)
O = WMS desenvolvimento

[ext]
basicConstraints = critical, CA:TRUE, pathlen:0
keyUsage = critical, keyCertSign, cRLSign
subjectKeyIdentifier = hash
nameConstraints = critical, permitted;IP:192.168.0.0/255.255.0.0, permitted;IP:10.0.0.0/255.0.0.0, permitted;IP:172.16.0.0/255.240.0.0, permitted;IP:127.0.0.0/255.0.0.0, permitted;DNS:localhost
`
  )
  run(openssl, [
    'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '825',
    '-keyout', CA_KEY, '-out', CA_CERT, '-config', config
  ])
}

function createServerCert(openssl, host, keyPath, certPath) {
  const config = join(DIR, `server-${host}.cnf`)
  const csr = join(DIR, `server-${host}.csr`)
  writeFileSync(
    config,
    `[req]
distinguished_name = dn
prompt = no

[dn]
CN = ${host}

[ext]
basicConstraints = critical, CA:FALSE
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = IP:${host}, IP:127.0.0.1, DNS:localhost
`
  )
  run(openssl, [
    'req', '-newkey', 'rsa:2048', '-nodes', '-sha256',
    '-keyout', keyPath, '-out', csr, '-config', config
  ])
  // Até 825 dias é o máximo que o iPhone aceita; 1 ano basta
  run(openssl, [
    'x509', '-req', '-in', csr, '-CA', CA_CERT, '-CAkey', CA_KEY, '-CAcreateserial',
    '-days', '365', '-sha256', '-out', certPath, '-extfile', config, '-extensions', 'ext'
  ])
}

const host = process.env.DEV_HOST?.trim() || findLanAddress()
if (!host) {
  console.error('Não achei o IP da rede local. Rode com DEV_HOST=192.168.x.x')
  process.exit(1)
}

mkdirSync(DIR, { recursive: true })
const serverKey = join(DIR, `server-${host}-key.pem`)
const serverCert = join(DIR, `server-${host}.pem`)

if (!existsSync(CA_CERT) || !existsSync(CA_KEY) || !existsSync(serverCert)) {
  const openssl = findOpenssl()
  if (!existsSync(CA_CERT) || !existsSync(CA_KEY)) {
    console.log('Criando a autoridade certificadora de desenvolvimento…')
    createCa(openssl)
  }
  console.log(`Criando o certificado para ${host}…`)
  createServerCert(openssl, host, serverKey, serverCert)
}

// Página simples só para o celular baixar a CA (é pública: não tem a chave)
const caFile = readFileSync(CA_CERT)
const caServer = createServer((request, response) => {
  if (request.url === '/wms-dev-ca.crt') {
    response.writeHead(200, {
      'Content-Type': 'application/x-x509-ca-cert',
      'Content-Disposition': 'attachment; filename="wms-dev-ca.crt"'
    })
    response.end(caFile)
    return
  }
  response.writeHead(302, { Location: '/wms-dev-ca.crt' })
  response.end()
})
caServer.on('error', error => {
  console.warn(`Não deu para servir a CA na porta ${CA_PORT}: ${error.message}`)
})
caServer.listen(CA_PORT, '0.0.0.0')

console.log(`
  App:                    https://${host}:${PORT}
  Certificado (1ª vez):   http://${host}:${CA_PORT}/wms-dev-ca.crt
`)

const next = spawn(
  process.execPath,
  [
    join('node_modules', 'next', 'dist', 'bin', 'next'),
    'dev',
    '--hostname', '0.0.0.0',
    '--port', String(PORT),
    '--experimental-https',
    '--experimental-https-key', serverKey,
    '--experimental-https-cert', serverCert
  ],
  { stdio: 'inherit', env: { ...process.env, DEV_LAN_HOST: host } }
)

const stop = () => next.kill('SIGINT')
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
next.on('exit', code => {
  caServer.close()
  process.exit(code ?? 0)
})
