# Where's My Skincare (WMS)

<p><a href="README.md"><img alt="Switch to English" src="https://img.shields.io/badge/EN-6B7280?style=for-the-badge"></a> <img alt="PT-BR" src="https://img.shields.io/badge/PT--BR-3A6B4D?style=for-the-badge"></p>

![Capa do WMS: o app na moldura de celular, ao lado do QR code para abrir no telefone](screenshots/00-cover.jpg)

PWA para organizar o autocuidado com a pele: coleção de produtos, rotinas da manhã e da noite, procedimentos estéticos, favoritos, histórico de produtos terminados e o registro diário de como a pele está.

Feito para o celular: pode ser instalado na tela inicial, envia lembretes por push, funciona com tela própria quando está sem internet e cadastra produtos pela câmera com IA integrada (código de barras ou foto da embalagem). Em telas grandes, o app aparece numa moldura com largura de celular, ao lado de um QR code para abrir no telefone.

**Produção:** [wheresmyskincare.app](https://www.wheresmyskincare.app)

## Sumário

- [Telas](#telas)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como rodar localmente](#como-rodar-localmente)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Comandos](#comandos)
- [Arquitetura](#arquitetura)
- [Rotas](#rotas)
- [Banco de dados](#banco-de-dados)
- [Deploy](#deploy)
- [Convenções](#convenções)
- [Pontos de atenção](#pontos-de-atenção)
- [Licença](#licença)

## Telas

Clique numa imagem para ampliar.

| | |
| --- | --- |
| **Primeiro acesso**<br>[![Splash, boas-vindas, login e cadastro](screenshots/01-first-access.jpg)](screenshots/01-first-access.jpg) | **Início**<br>[![Início, convite para instalar o app, estado da pele e notificações](screenshots/02-home.jpg)](screenshots/02-home.jpg) |
| **Cadastro com IA**<br>[![Foto da embalagem, leitura por IA e produto reconhecido](screenshots/03-ai-product-scan.jpg)](screenshots/03-ai-product-scan.jpg) | **Registro de rotina**<br>[![Rotina de hoje, edição da rotina e linha do tempo com a sequência de dias](screenshots/04-routine-log.jpg)](screenshots/04-routine-log.jpg) |
| **Minha coleção**<br>[![Produtos da coleção, menu de adicionar e filtro por categoria](screenshots/05-my-collection.jpg)](screenshots/05-my-collection.jpg) | **Gestão de produtos**<br>[![Edição de produto, avaliação ao terminar e histórico de terminados](screenshots/06-product-management.jpg)](screenshots/06-product-management.jpg) |
| **Favoritos e perfil**<br>[![Mosaico de favoritos e perfil com resumo e produtos mais usados](screenshots/07-favorites-and-profile.jpg)](screenshots/07-favorites-and-profile.jpg) | **Notificações push**<br>[![Simulação dos lembretes chegando na tela bloqueada e na tela inicial do celular, com o app fechado](screenshots/08-push-notifications.jpg)](screenshots/08-push-notifications.jpg) |

## Funcionalidades

### Conta

- Cadastro e login com e-mail e senha ou com Google; recuperação de senha por link no e-mail.
- Sessão salva no aparelho e renovada automaticamente. Coleção, Rotina, Favoritos e Perfil pedem login; quem não está logado vê um convite para entrar.
- **Onboarding:** questionário de 3 passos (data de nascimento, tipo de pele, preocupações) que aparece 10 segundos depois de entrar, até ser respondido.
- **Exclusão de conta:** apaga dados, fotos e login, depois de digitar `EXCLUIR`.

### Início (`/`)

- Saudação, sino de notificações com contador e o botão **"Como está sua pele hoje?"**: até 2 de 6 estados (Radiante, Ressecada, Oleosa, Acneica, Sensível, Opaca), um registro por dia.
- Botão **Adicionar** com atalhos para cadastrar produto (com acesso direto ao scanner) ou procedimento.
- Calendário do mês com os dias que têm rotina e os botões **Diurna** e **Noturna**, que viram **Editar** quando a rotina do dia já existe.

### Registro de rotina

- Produtos da coleção por categoria; tocar adiciona ou remove, arrastar reordena. Campo de observações.
- Setas para registrar ou corrigir outros dias. Salvar sem produtos apaga a rotina do dia.
- Ao salvar: produto **Fechado** usado pela primeira vez passa para **Em uso** (com data de abertura e notificação); produto **Pausado** pede confirmação e volta para **Em uso**.

### Coleção (`/collection`)

- Busca por nome ou marca, abas **Produtos** e **Procedimentos** com filtro (categoria ou situação).
- **Produtos:** cartões com foto, status, estoque e data de abertura; rolagem infinita; favoritar com animação.
- **Cadastro e edição:** foto, nome, marca, categoria (14 opções), período de uso, quantidade, valor (R$), estado, abertura, validade e notas. Pausar registra a data da pausa.
- **"Terminei":** nota de 1 a 5, se compraria de novo e avaliação. Se há outra unidade, ela vira um frasco novo fechado; se era a última, o produto sai da coleção e vai para o histórico.
- **Procedimentos:** agrupados por mês, com tipo, profissional, data, próxima sessão, valor e notas; situação **Agendado**, **Em andamento** ou **Realizado**.

### Scanner (`/collection/scan`)

Cadastro de produtos com **IA integrada** (Google Gemini): a câmera em tela cheia, que fica aberta entre leituras, identifica o produto e preenche o cadastro sozinha.

1. **Código de barras:** procura no catálogo próprio (`product_catalog`) e, se não achar, no Open Beauty Facts e no SI5 Global; o resultado é guardado no catálogo e preenche o cadastro.
2. **Foto da embalagem:** se o código não for encontrado (ou não houver código), a pessoa fotografa o produto e o Gemini lê marca, nome e categoria.
3. **Foto da internet:** o servidor busca imagens do produto (Serper, com SerpApi de reserva) e o Gemini escolhe a que mostra o mesmo produto em foto limpa. Sem chave de busca, o cadastro fica com a foto tirada pela pessoa.

Códigos cadastrados à mão também entram no catálogo (sem foto), para a próxima pessoa.

### Histórico de rotinas (`/routines`)

- **Sequência** de dias seguidos com a próxima meta (7, 14, 21, 30, 50, 100, 365).
- **Linha do tempo** por dia, com **Repetir hoje** para reaproveitar uma rotina antiga.
- **Calendário** com manhã e noite marcadas separadamente; tocar num dia abre os detalhes.

### Favoritos (`/favorites`)

Mosaico dos favoritos, ordenado pelo uso em rotinas; o mais usado ganha destaque.

### Perfil (`/profile`)

- Cartão com foto, idade, tipo de pele e data de entrada.
- Carrossel de números: produtos (total, em uso, fechados, vencendo em 30 dias), terminados e duração média, procedimentos, rotinas da semana, sequência atual e recorde, estados da pele dos últimos 7 dias.
- Top 10 produtos mais usados.
- **Terminados (`/profile/finished`):** resumo do ano e lista por mês; **De novo** devolve o produto à coleção.
- Preferências de notificação, editar perfil, sair, Política de privacidade e Termos de uso.

### Notificações

- **Sininho:** últimas 50 notificações; deslizar apaga, fechar o painel marca como lidas.
- **Push:** o servidor verifica a cada 15 minutos, no fuso de cada pessoa. Cada lembrete também vai para o sininho.

| Lembrete | Quando |
| --- | --- |
| Rotina da manhã / da noite | No horário escolhido (padrão 08:00 e 21:00), se a rotina do período não foi registrada |
| Sequência em risco | 19:00, sem rotina no dia e com sequência de 2 dias ou mais |
| Produto perto de vencer | 10:00, 30 dias antes e na última semana (vários produtos viram uma notificação) |
| Procedimento | Véspera às 19:00 e no dia às 08:00 |
| Produto pausado | 10:00, ao completar 30 dias pausado |

### Experiência do app

- **Instalação:** convite após 1 minuto de uso, com passo a passo para iPhone e Android, nunca no meio de um formulário.
- **Offline:** tela "Você está sem internet"; fotos e arquivos do app ficam em cache.
- Splash animado uma vez por sessão, aviso para girar o celular deitado, moldura de celular em telas grandes.
- Visual em glassmorphism, folhas animadas e paleta verde.

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| Interface | React 19, TypeScript (estrito), Tailwind CSS 3 |
| Componentes | Radix UI (Slot, Label), `class-variance-authority`, `clsx`, `tailwind-merge`, Lucide React |
| Animações | Framer Motion, `tailwindcss-animate` |
| Arrastar e soltar | dnd-kit |
| Datas | date-fns (`pt-BR`) |
| Backend | Supabase: Auth, Postgres com RLS, Storage, `pg_cron`, `pg_net` |
| Push | Web Push com VAPID (`web-push`) e service worker próprio |
| Scanner | `barcode-detector`, Gemini (leitura da foto), Serper / SerpApi (busca de imagens), Open Beauty Facts e SI5 Global (catálogos) |
| Feedback | Sonner |
| Métricas | Vercel Analytics |
| Testes | Vitest |
| Hospedagem | Vercel |

## Como rodar localmente

**Pré-requisitos:** [Bun](https://bun.sh), Node.js 20+ (o Vitest precisa dele) e um projeto Supabase com o schema aplicado (veja [Banco de dados](#banco-de-dados)).

```bash
bun install          # o lockfile versionado é o bun.lock: mantenha-o em dia ao mudar dependências
# crie o .env.local com as variáveis da próxima seção
bun run dev          # http://localhost:3000
```

> Em `localhost` o service worker não guarda cache. Para testar offline ou push, use `bun run build && bun run start` ou a Vercel.

### Testar a câmera no celular

O navegador só libera a câmera em `https` ou em `localhost`. Opções:

- **`bun run dev:https`:** sobe o servidor em `https://<ip-da-rede>:3000`. Na primeira vez cria em `certificates/` (fora do Git) uma CA local, limitada a IPs de rede local, e serve o certificado em `http://<ip>:3001/wms-dev-ca.crt` para instalar uma vez no celular. Use `DEV_HOST=192.168.x.x` se o IP detectado estiver errado.
- **Túnel https:** no VS Code, aba **Portas** › **Encaminhar uma porta** › `3000`, ou `bunx cloudflared tunnel --url http://localhost:3000`. O `next.config.mjs` já libera esses domínios no modo dev. O endereço fica público enquanto o túnel existir: feche ao terminar.

## Variáveis de ambiente

| Variável | Uso | Onde |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase | navegador e servidor |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública (anon) | navegador e servidor |
| `SUPABASE_SECRET_KEY` | Chave secreta (`sb_secret_...`) que ignora o RLS: exclusão de conta, lembretes e catálogo | servidor |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Chave pública VAPID | navegador e servidor |
| `VAPID_PRIVATE_KEY` | Chave privada VAPID | servidor |
| `VAPID_SUBJECT` | Contato do remetente do push (`mailto:...` ou URL) | servidor |
| `CRON_SECRET` | Senha enviada pelo `pg_cron` à rota de lembretes | servidor |
| `GEMINI_API_KEY` | Google AI Studio: lê a foto da embalagem e escolhe a foto da internet | servidor |
| `GEMINI_MODEL` | Opcional, padrão `gemini-flash-lite-latest` | servidor |
| `SI5_TOKEN` | Opcional: SI5 Global; sem ele, só o Open Beauty Facts é consultado | servidor |
| `SERPER_API_KEY` | Opcional: [Serper](https://serper.dev), busca da foto na internet | servidor |
| `SERPAPI_API_KEY` | Opcional: [SerpApi](https://serpapi.com), reserva quando o Serper falha ou esgota | servidor |

Para gerar as chaves VAPID: `bunx web-push generate-vapid-keys`.

> O `.env.local` é ignorado pelo Git. Nunca coloque chaves em commits ou na documentação. Toda variável nova também precisa ser configurada na Vercel.

## Comandos

| Comando | Descrição |
| --- | --- |
| `bun run dev` | Servidor de desenvolvimento |
| `bun run dev:https` | Servidor de desenvolvimento em https na rede local (câmera no celular) |
| `bun run build` | Build de produção (o que a Vercel executa) |
| `bun run start` | Sobe a build de produção |
| `bun run lint` | ESLint |
| `bunx tsc --noEmit` | Checagem de tipos |
| `bun run test` / `bun run test:watch` | Testes (Vitest), uma vez ou em modo observação |

Os testes ficam ao lado de cada módulo (`*.test.ts`) e cobrem as funções puras de `src/lib`: datas, sequência, status de procedimentos, horários de lembretes, preços, categorias, duração dos produtos, autenticação, catálogo e reconhecimento de produtos. Rodam com o fuso fixo em `America/Sao_Paulo` (`vitest.config.mts`). Telas e fluxos devem ser conferidos no navegador.

## Arquitetura

```text
.
├── proxy.ts               # Renova a sessão do Supabase nas áreas logadas (substitui o middleware no Next 16)
├── next.config.mjs        # Cabeçalhos de segurança, cache do sw.js e imagens remotas
├── public/                # sw.js (cache, offline e push), offline.html, ícones, QR code
├── scripts/dev-https.mjs  # Servidor https local para testar a câmera no celular
├── skills/                # Instruções do assistente de código (commit, checagens, limpeza)
├── docs/                  # Documentação complementar
├── screenshots/           # Imagens das telas usadas nos READMEs
├── supabase/migrations/   # Migrações SQL versionadas
└── src/
    ├── app/               # Rotas (App Router), manifest, robots, sitemap
    │   └── api/           # Conta, catálogo/scanner e cron de lembretes
    ├── components/        # Componentes por domínio e primitivos em ui/
    ├── hooks/             # Estado e regras de tela
    ├── lib/               # Funções puras: datas, preços, rotinas, push, Supabase
    ├── providers/         # Autenticação, onboarding, instalação, dados da home
    ├── services/          # Consultas e mutações no Supabase, por domínio
    └── types/             # Tipos gerados do banco e aliases de domínio
```

- **Acesso a dados no cliente:** as páginas são client components que usam hooks, que chamam os services. Os services usam o cliente Supabase do navegador e o RLS isola os dados de cada pessoa.
- **Servidor só onde é preciso:** as rotas de `src/app/api` usam a chave secreta (exclusão de conta, catálogo, lembretes) ou chaves de APIs externas (Gemini, Serper), e conferem o token da sessão de quem chama.
- **Cache da home:** `HomeDataProvider` guarda rotinas e produtos em memória; mutações que os afetam chamam `clearHomeDataCache()`.
- **Moldura em telas grandes:** a janela principal carrega o próprio app num iframe com largura de celular (`DesktopShell`).

## Rotas

| Rota | Acesso | Descrição |
| --- | --- | --- |
| `/` | Público | Início, estado da pele e registro de rotina |
| `/auth/login`, `/auth/sign-up` | Público | Login e cadastro |
| `/auth/forgot-password`, `/auth/reset-password` | Público / link do e-mail | Recuperação de senha |
| `/auth/callback` | Público | Retorno do login com Google |
| `/auth/confirm` | Link do e-mail | Confere o token dos e-mails do Supabase (funciona em qualquer navegador) |
| `/collection/products` | Logado | Produtos (`?q=`, `?category=`); `/collection` redireciona para cá |
| `/collection/procedures` | Logado | Procedimentos (`?q=`, `?status=upcoming\|done`) |
| `/collection/newProduct` | Logado | Cadastro de produto; aceita dados vindos do scanner (`?barcode=&name=&brand=&category=&image=`, `?photo=1`, `?ai=1`) |
| `/collection/newProcedure` | Logado | Cadastro de procedimento |
| `/collection/scan` | Logado | Scanner |
| `/routines` | Logado | Sequência, linha do tempo e calendário |
| `/favorites` | Logado | Favoritos |
| `/profile`, `/profile/finished` | Logado | Perfil e produtos terminados |
| `/privacidade`, `/termos` | Público | Política de privacidade e Termos de uso |
| `DELETE /api/account` | Sessão | Exclui a conta de quem chamou |
| `GET /api/catalog/[barcode]` | Sessão | Busca no catálogo, no Open Beauty Facts e no SI5, guardando o resultado |
| `POST /api/catalog` | Sessão | Adiciona ao catálogo um código cadastrado à mão |
| `POST /api/catalog/recognize` | Sessão | Lê a foto da embalagem com o Gemini |
| `POST /api/catalog/web-photo` | Sessão | Busca e escolhe a foto do produto na internet (204 sem foto, 429 cota esgotada; nada é guardado) |
| `/api/cron/notifications` | `CRON_SECRET` | Calcula e envia os lembretes |

## Banco de dados

Postgres do Supabase com RLS em todas as tabelas: cada pessoa só lê e altera os próprios dados.

| Tabela | Conteúdo |
| --- | --- |
| `profiles` | Nome, foto, nascimento, tipo de pele, preocupações, onboarding |
| `products` | Coleção: dados, status (`closed`, `open`, `paused`), quantidade, datas, favorito, código de barras |
| `user_routines` | Uma linha por dia e período (`diurna`/`noturna`), produtos usados (`jsonb`) e notas |
| `finished_products` | Terminados, com nota, duração e se compraria de novo |
| `procedures` | Procedimentos, sessões, valor e notas |
| `skin_moods` | Estado da pele, um registro por dia |
| `notifications` | Notificações do sininho |
| `push_subscriptions` | Aparelhos inscritos no push |
| `notification_preferences` | Lembretes, horários e fuso |
| `push_notification_log` | Lembretes já enviados (só o servidor acessa) |
| `product_catalog` | Catálogo por código de barras, com a origem do dado (só o servidor acessa) |

**Storage:** `avatars/<user_id>/` (perfil), `products/<user_id>/` (produtos) e o bucket do catálogo, público para leitura e gravado só pelo servidor.

Mudanças de schema vão em `supabase/migrations/` (`AAAAMMDD_descricao.sql`), sem editar migrações já aplicadas, e `src/types/database.types.ts` precisa acompanhar. O agendamento dos lembretes está em `20261123_push_reminders_cron_url.sql`: o cron lê do Vault o `cron_secret` (mesmo valor do `CRON_SECRET`) e o `app_url`.

## Deploy

A Vercel publica a cada push na `main`.

1. Configure na Vercel todas as [variáveis de ambiente](#variáveis-de-ambiente).
2. No Supabase:
   - aplique as migrações e ative `pg_cron` e `pg_net`;
   - salve o `cron_secret` no Vault (o `app_url` é criado pela migração);
   - cadastre `https://<domínio>/auth/callback` e `https://<domínio>/auth/confirm` nas URLs de redirecionamento;
   - ative o provedor Google.
3. Se o domínio mudar, atualize o `app_url` no Vault. Trocar de projeto Supabase só exige atualizar as variáveis: o `next.config.mjs` lê o host de `NEXT_PUBLIC_SUPABASE_URL`.

## Pontos de atenção

- O scanner depende de cotas gratuitas de serviços externos (Gemini, Serper/SerpApi); quando acabam, o cadastro segue sem a leitura ou sem a foto da internet.

## Licença

Código **source-available** sob a [PolyForm Strict 1.0.0](LICENSE): o código pode ser lido e estudado, e usado só para fins não comerciais. **Não é permitido** distribuir, copiar para outro projeto, modificar ou criar obras derivadas.

A identidade visual do app é da autora e não está incluída na licença.
