# Where's My Skincare (WMS)

Aplicativo web (PWA) para organizar o autocuidado com a pele em um só lugar: a coleção de produtos, as rotinas da manhã e da noite, os procedimentos estéticos, os favoritos, o histórico de produtos terminados e o registro diário de como a pele está.

Foi pensado para o celular. Pode ser instalado na tela inicial, envia lembretes por notificação push e mostra uma tela própria quando está sem internet. Em telas grandes, o app aparece numa moldura com largura de celular, ao lado de um QR code para abrir no telefone.

- Produção: [wheresmyskincare.app](https://www.wheresmyskincare.app)

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como rodar localmente](#como-rodar-localmente)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Comandos](#comandos)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Rotas](#rotas)
- [Banco de dados](#banco-de-dados)
- [Deploy](#deploy)
- [Convenções](#convenções)
- [Limitações conhecidas](#limitações-conhecidas)

## Funcionalidades

### Conta e acesso

- Cadastro e login com e-mail e senha, ou com conta Google.
- **Recuperação de senha:** "Esqueceu a senha?" envia por e-mail um link para criar uma senha nova.
- A sessão fica salva no aparelho e é renovada automaticamente.
- As telas de Coleção, Rotina e Favoritos pedem login. Quem não está logado vê um painel convidando a entrar ou criar conta.
- **Onboarding:** enquanto não for respondido, um questionário de 3 passos aparece 10 segundos depois de entrar no app. Ele pergunta a data de nascimento, o tipo de pele e as principais preocupações.
- **Exclusão de conta:** apaga todos os dados, as fotos e o login. Para confirmar, a pessoa precisa digitar `EXCLUIR`.

### Início (`/`)

- Saudação com o primeiro nome, sino de notificações com contador de não lidas e o botão **"Como está sua pele hoje?"**.
- **Estado da pele do dia:** é possível escolher até 2 de 6 estados (Radiante, Ressecada, Oleosa, Acneica, Sensível, Opaca). Existe um registro por dia; registrar de novo edita o do dia.
- **Botão "Adicionar":** abre os atalhos para cadastrar um produto ou um procedimento. Os atalhos se fecham sozinhos depois de alguns segundos.
- **Registrar rotina:** um calendário do mês destaca os dias que têm rotina; tocar num desses dias abre o que foi usado. Os botões **Diurna** e **Noturna** abrem o registro de hoje e viram **Editar** quando a rotina do dia já existe.

### Registro de rotina

- Tela cheia com os produtos da coleção separados por categoria. Tocar num produto o adiciona à rotina ou o remove.
- A ordem dos produtos escolhidos pode ser alterada arrastando.
- Campo de observações livre.
- As setas navegam para o dia anterior ou o seguinte, para registrar ou corrigir dias passados.
- Salvar uma rotina sem nenhum produto apaga a rotina daquele dia.
- **Automações ao salvar:**
  - um produto **Fechado** usado pela primeira vez passa para **Em uso**, com a data de abertura igual ao dia da rotina, e gera uma notificação no sininho;
  - um produto **Pausado** pede confirmação antes de entrar na rotina e volta para **Em uso** quando ela é salva.

### Coleção (`/collection`)

- Busca por nome ou marca e abas **Produtos** e **Procedimentos**. Tocar na aba ativa abre o filtro: categoria, no caso de produtos, ou situação, no caso de procedimentos.
- **Produtos:**
  - grade em cartões com foto, status (Fechado, Em uso, Pausado), unidades em estoque e data de abertura;
  - carrega mais produtos conforme a rolagem;
  - favoritar mostra uma animação de coração sobre a foto.
- **Cadastro de produto:** foto, nome, marca, categoria (14 opções), período de uso (manhã, noite ou ambos), quantidade, valor pago (com máscara de R$), estado inicial, data de abertura, validade e notas.
- **Edição:** altera todos os campos, troca a foto e muda o status. Pausar marca a data da pausa. A edição também permite excluir um cadastro feito por engano.
- **"Terminei":** pede uma nota de 1 a 5, se compraria de novo e uma avaliação. O produto vai para o histórico de terminados.
  - Se havia mais de uma unidade, a próxima vira um frasco novo, fechado.
  - Se era a última, o produto sai da coleção.
- **Procedimentos:**
  - lista agrupada por mês, com tipo (Botox, Limpeza de pele, Laser…), profissional, data, próxima sessão, valor e notas;
  - cada procedimento aparece como **Agendado**, **Em andamento** (tem sessão futura) ou **Realizado**.

### Histórico de rotinas (`/routines`)

- **Sequência:** conta os dias seguidos com rotina e mostra a próxima meta (7, 14, 21, 30, 50, 100, 365 dias).
- **Linha do tempo:** agrupada por dia ("Hoje", "Ontem", "Qua, 12 nov"), com o botão **Repetir hoje** para reaproveitar uma rotina antiga.
- **Calendário:** marca separadamente manhã e noite. Tocar num dia abre os detalhes, de onde dá para editar.

### Favoritos (`/favorites`)

- Mosaico de produtos favoritos ordenado pelo número de vezes que cada um foi usado em rotinas. O mais usado ganha destaque.

### Perfil (`/profile`)

- Cartão com foto (tocar troca a imagem), idade, tipo de pele e data de entrada.
- **Carrossel de números:**
  - produtos (total, em uso, fechados, vencendo em 30 dias);
  - terminados e média de dias que cada produto durou;
  - procedimentos e a próxima data;
  - rotinas da semana;
  - sequência atual e recorde;
  - estados da pele nos últimos 7 dias.
- **Top produtos:** os 10 mais usados nas rotinas.
- **Produtos terminados (`/profile/finished`):**
  - resumo do ano (total, média de dias, quantos compraria de novo) e lista agrupada por mês;
  - o botão **De novo** devolve um produto à coleção.
- **Notificações:** ativa ou desativa o push no aparelho e escolhe os lembretes e horários.
- Editar perfil, sair e links para a Política de privacidade e os Termos de uso.

### Notificações

- **Sininho:** mostra as últimas 50 notificações. Deslizar para a esquerda apaga uma; fechar o painel marca todas como lidas.
- **Lembretes por push:** o servidor verifica a cada 15 minutos o que enviar, no fuso horário de cada pessoa. Cada lembrete também fica registrado no sininho.

| Lembrete | Quando |
| --- | --- |
| Rotina da manhã / da noite | No horário escolhido (padrão 08:00 e 21:00), se a rotina daquele período ainda não foi registrada |
| Sequência em risco | 19:00, se ainda não houve rotina no dia e a sequência é de 2 dias ou mais |
| Produto perto de vencer | 10:00; um aviso 30 dias antes e outro na última semana (vários produtos viram uma notificação só) |
| Procedimento | Véspera às 19:00 e no dia às 08:00 |
| Produto pausado | 10:00, quando completa 30 dias pausado |

### Experiência do app

- **PWA instalável:** depois de 1 minuto de uso, o app mostra um convite para instalar. O convite tem passo a passo para iPhone e Android e nunca aparece no meio de um formulário.
- **Sem internet:** as páginas abrem uma tela "Você está sem internet". Fotos e arquivos do app ficam guardados no aparelho.
- **Splash:** uma abertura animada com o logo, uma vez por sessão.
- **Celular deitado:** um aviso pede para girar o aparelho.
- **Telas grandes:** o app aparece numa moldura com largura de celular, ao lado do logo e de um QR code.
- **Visual:** glassmorphism, folhas animadas e paleta em tons de verde.

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| Interface | React 19, TypeScript (modo estrito), Tailwind CSS 3 |
| Componentes | Radix UI (Slot, Label), `class-variance-authority`, `clsx`, `tailwind-merge`, Lucide React |
| Animações | Framer Motion, `tailwindcss-animate` |
| Arrastar e soltar | dnd-kit |
| Datas | date-fns (locale `pt-BR`) |
| Backend | Supabase: autenticação, Postgres com RLS, Storage, `pg_cron` e `pg_net` |
| Push | Web Push com VAPID (`web-push`) e service worker próprio |
| Feedback | Sonner (toasts personalizados) |
| Métricas | Vercel Analytics |
| Hospedagem | Vercel |

## Como rodar localmente

**Pré-requisitos:** Node.js 20 ou superior e um projeto Supabase com o schema aplicado (veja [Banco de dados](#banco-de-dados)).

1. Instale as dependências:

   ```bash
   npm install
   ```

   O lockfile versionado é o `bun.lock`. Se usar Bun (`bun install`), o lockfile continua em dia. Ao mudar dependências, mantenha o `bun.lock` sincronizado.

2. Crie o arquivo `.env.local` na raiz com as variáveis da próxima seção.

3. Rode o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

4. Abra [http://localhost:3000](http://localhost:3000).

> Em `localhost`, o service worker não é registrado e não guarda nada em cache. Para testar o modo offline ou o push, use a build de produção (`npm run build && npm run start`) ou o ambiente da Vercel.

> **Câmera do scanner no celular:** o navegador só libera a câmera em `https` (ou em `localhost`). Pelo IP da rede (`http://192.168...:3000`) a tela do scanner avisa que a página não é segura. Para testar no celular com o `npm run dev` rodando, abra um túnel https temporário: no VS Code, aba **Portas** › **Encaminhar uma porta** › `3000` (endereço `https://...devtunnels.ms`), ou em outro terminal `npx cloudflared tunnel --url http://localhost:3000` (endereço `https://...trycloudflare.com`; se der erro 429, tente de novo em alguns minutos). O `next.config.mjs` já libera os dois domínios no modo dev. Com visibilidade pública, o endereço fica aberto a qualquer um enquanto o túnel existir: feche ao terminar.

## Variáveis de ambiente

| Variável | Uso | Onde é lida |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase | navegador e servidor |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública (anon) do Supabase | navegador e servidor |
| `SUPABASE_SECRET_KEY` | Chave secreta (`sb_secret_...`) que ignora o RLS | só servidor: exclusão de conta, lembretes e catálogo do scanner |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Chave pública VAPID para inscrever o aparelho no push | navegador e servidor |
| `VAPID_PRIVATE_KEY` | Chave privada VAPID para assinar os envios | só servidor |
| `VAPID_SUBJECT` | Contato do remetente do push (`mailto:...` ou URL) | só servidor |
| `CRON_SECRET` | Senha que o `pg_cron` envia para a rota de lembretes | só servidor |
| `COSMOS_TOKEN` | Token do Bluesoft Cosmos (opcional): sem ele, o scanner consulta só o Open Beauty Facts | só servidor |
| `GEMINI_API_KEY` | Chave da API do Gemini (Google AI Studio): lê a foto da embalagem no scanner, recorta a capa e escolhe a foto da internet | só servidor |
| `GEMINI_MODEL` | Modelo do Gemini (opcional, padrão `gemini-flash-lite-latest`) | só servidor |
| `SERPAPI_API_KEY` | Chave da [SerpApi](https://serpapi.com) (opcional): reserva da busca de imagens, usada quando o Serper falha ou acaba | só servidor |
| `SERPER_API_KEY` | Chave do [Serper](https://serper.dev) (busca de imagens do Google) para a foto da internet no scanner (opcional: sem ela, a capa é só a foto da pessoa) | só servidor |

Para gerar um par de chaves VAPID:

```bash
npx web-push generate-vapid-keys
```

> O `.env.local` é ignorado pelo Git. Nunca coloque chaves em commits, issues ou na documentação. Toda variável nova também precisa ser configurada na Vercel.

## Comandos

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento em `http://localhost:3000` |
| `npm run build` | Build de produção (é o que a Vercel executa) |
| `npm run start` | Sobe a build de produção localmente |
| `npm run lint` | ESLint em todo o projeto |
| `npx tsc --noEmit` | Checagem de tipos |
| `npm test` | Roda os testes automatizados (Vitest) |
| `npm run test:watch` | Testes em modo observação, rodando de novo a cada mudança |

Os testes (`*.test.ts`, ao lado de cada módulo) cobrem as regras de `src/lib`: datas, sequência de dias, status de procedimentos, horários dos lembretes, preços, categorias e duração dos produtos. Eles rodam com o fuso fixo em `America/Sao_Paulo` (`vitest.config.mts`), para pegar erros de dia trocado. Telas e fluxos alterados ainda devem ser conferidos no navegador.

## Estrutura de pastas

```text
.
├── proxy.ts                   # Renova a sessão do Supabase nas áreas logadas
├── next.config.mjs            # Cabeçalhos de segurança, cache do sw.js e imagens remotas
├── public/
│   ├── sw.js                  # Service worker: cache, tela offline e push
│   ├── offline.html           # Tela exibida sem internet
│   ├── qr-app.svg             # QR code da versão de tela grande
│   └── icons/                 # Ícones do PWA e favicons
├── skills/                    # Instruções para o assistente de código (commit e checagens)
├── supabase/
│   ├── migrations/            # Migrações SQL versionadas
│   └── config.toml            # Configuração do Supabase CLI
└── src/
    ├── app/                   # Rotas (App Router), layout raiz, manifest, robots, sitemap
    │   └── api/               # Rotas de servidor: exclusão de conta e cron de lembretes
    ├── components/            # Componentes por domínio (collection, routines, profile…) e ui/
    ├── hooks/                 # Estado e regras de tela (useProducts, useSaveRoutine…)
    ├── lib/                   # Funções puras: datas, preços, rotinas, push, PWA, Supabase
    ├── providers/             # Contextos: autenticação, onboarding, instalação, dados da home
    ├── services/              # Consultas e mutações no Supabase, por domínio
    └── types/                 # Tipos gerados do banco e tipos de domínio
```

## Rotas

| Rota | Acesso | Descrição |
| --- | --- | --- |
| `/` | Público | Início, estado da pele e registro de rotina |
| `/auth/login`, `/auth/sign-up` | Público | Login e cadastro |
| `/auth/forgot-password` | Público | Pedido do link de recuperação de senha |
| `/auth/reset-password` | Link do e-mail | Definição da nova senha |
| `/auth/callback` | Público | Retorno do login com Google e do link de recuperação de senha |
| `/collection` | Logado | Redireciona para `/collection/products` |
| `/collection/products` | Logado | Produtos (`?q=` busca, `?category=` filtro) |
| `/collection/procedures` | Logado | Procedimentos (`?q=` busca, `?status=upcoming\|done`) |
| `/collection/newProduct`, `/collection/newProcedure` | Logado | Cadastro de produto e de procedimento (`newProduct` aceita `?barcode=&name=&brand=&category=&image=`, `?photo=1` e `?ai=1`, vindos do scanner) |
| `/collection/scan` | Logado | Scanner em tela cheia: lê o código de barras ou tira a foto da embalagem para a IA ler e cadastrar o produto |
| `/routines` | Logado | Sequência, linha do tempo e calendário de rotinas |
| `/favorites` | Logado | Produtos favoritos |
| `/profile` | Logado | Perfil, números, notificações e conta |
| `/profile/finished` | Logado | Histórico de produtos terminados |
| `/privacidade`, `/termos` | Público | Política de privacidade e Termos de uso |
| `/api/account` (`DELETE`) | Token da sessão | Exclui a conta de quem chamou |
| `/api/catalog/[barcode]` (`GET`) | Token da sessão | Busca o produto no catálogo e, se não houver, no Open Beauty Facts e no Cosmos, guardando o resultado |
| `/api/catalog` (`POST`) | Token da sessão | Adiciona ao catálogo um código cadastrado à mão (sem foto) |
| `/api/catalog/recognize` (`POST`) | Token da sessão | Lê a foto da embalagem com o Gemini: marca, nome, categoria e posição do produto na foto |
| `/api/catalog/segment` (`POST`) | Token da sessão | Contorno da embalagem na foto (modelo `gemini-robotics-er-2-preview`), para a capa sair sem a mão e sem o fundo |
| `/api/catalog/web-photo` (`POST`) | Token da sessão | Foto do produto na internet: busca de imagens pelo Serper e o Gemini escolhe, comparando com a foto da pessoa, a que é o mesmo produto em foto limpa; devolve a imagem, nada é guardado |
| `/api/cron/notifications` | `CRON_SECRET` | Calcula e envia os lembretes |

## Banco de dados

O banco é o Postgres do Supabase. Todas as tabelas do usuário têm RLS, de modo que cada pessoa só lê e altera os próprios dados.

| Tabela | Conteúdo |
| --- | --- |
| `profiles` | Nome, foto, data de nascimento, tipo de pele, preocupações e se o onboarding foi feito |
| `products` | Coleção: dados do produto, status (`closed`, `open`, `paused`), quantidade, datas e favorito |
| `user_routines` | Uma linha por dia e período (`diurna`/`noturna`), com a lista de produtos usados (`jsonb`) e notas |
| `finished_products` | Histórico de produtos terminados, com nota, duração e se compraria de novo |
| `procedures` | Procedimentos, sessões, valor e notas |
| `skin_moods` | Estados da pele (1 ou 2 por registro, 1 registro por dia) |
| `notifications` | Notificações do sininho |
| `push_subscriptions` | Aparelhos inscritos para receber push |
| `notification_preferences` | Lembretes escolhidos, horários e fuso |
| `push_notification_log` | Lembretes já enviados, para nunca repetir (só o servidor acessa) |

**Storage:**

- `avatars/<user_id>/`: fotos de perfil.
- `products/<user_id>/`: fotos dos produtos.

As mudanças de schema ficam em `supabase/migrations/` (`AAAAMMDD_descricao.sql`). O tipo `src/types/database.types.ts` precisa acompanhar o schema. O agendamento dos lembretes está em `20261123_push_reminders_cron_url.sql`, que substitui o de `20261112_push_reminders_cron.sql`. O cron lê do Vault do Supabase o `cron_secret` (mesmo valor do `CRON_SECRET`) e o `app_url` (domínio do app, criado automaticamente pela migração).

## Deploy

O deploy é feito na Vercel a cada push na branch `main`.

1. Configure na Vercel todas as [variáveis de ambiente](#variáveis-de-ambiente).
2. No Supabase:
   - aplique as migrações;
   - ative as extensões `pg_cron` e `pg_net`;
   - salve o `cron_secret` no Vault (o `app_url` é criado pela migração);
   - cadastre `https://<domínio>/auth/callback` nas URLs de redirecionamento da autenticação (usada pelo Google e pela recuperação de senha);
   - ative o provedor Google.
3. Se o domínio mudar, atualize o segredo `app_url` no Vault (instruções em `20261123_push_reminders_cron_url.sql`). Trocar de projeto Supabase só exige atualizar as variáveis de ambiente: o `next.config.mjs` lê o host de `NEXT_PUBLIC_SUPABASE_URL`.

## Convenções

- Textos da interface, comentários e documentação em português. Mensagens de commit em inglês, no padrão Conventional Commits (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`).
- Imports a partir de `src` com o alias `@/`.
- Consultas ao Supabase ficam em `src/services`; regras de tela, em `src/hooks`; funções puras, em `src/lib`.
- Categorias de produto vêm de `PRODUCT_CATEGORIES` em `src/lib/category.ts`; para criar uma nova, adicione-a lá e o ícone correspondente em `src/components/collection/categoryIcons.tsx`.
- Mutações que afetam produtos ou rotinas chamam `clearHomeDataCache()`.
- Datas de rotina e de estado da pele são chaves locais `yyyy-MM-dd`. Use os helpers de `src/lib/date.ts` em vez de `new Date(string)` ou `toISOString()`.
- Componentes reutilizáveis ficam em `src/components/ui`; os de uma funcionalidade, na pasta do domínio.
- Nunca edite uma migração já aplicada: crie uma nova.

## Limitações conhecidas

- O schema base foi criado direto no Supabase e não está nas migrações: as tabelas `profiles`, `products`, `user_routines`, `skin_moods` e `notifications`, o bucket `products` e a criação automática da linha de `profiles` no cadastro (o app não cria essa linha). Para recriar o banco do zero, é preciso exportar esse schema do projeto atual.
- Os testes automatizados cobrem só as funções puras; telas, hooks e acesso ao banco não têm testes.

## Licença

O projeto não declara uma licença. Antes de reutilizar ou distribuir o código, alinhe com a autora.
