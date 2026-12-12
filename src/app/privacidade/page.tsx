import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ContactEmail,
  LegalList,
  LegalPage,
  LegalSection
} from '@/components/legal/LegalPage'
import { SITE_NAME } from '@/lib/site'
import { TERMS_PATH } from '@/lib/legal'

export const metadata: Metadata = {
  title: 'Política de privacidade',
  description: `Como o ${SITE_NAME} coleta, usa e protege os seus dados.`
}

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Política de privacidade"
      intro={
        <p>
          Esta política explica quais dados o {SITE_NAME} (WMS) coleta, por que
          coleta, com quem compartilha e quais são os seus direitos, de acordo
          com a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018). Ao
          usar o app, você declara que leu e entendeu esta política.
        </p>
      }
    >
      <LegalSection title="1. Quais dados coletamos">
        <LegalList
          items={[
            <>
              <b>Conta:</b> nome, e-mail e senha (guardada de forma
              criptografada). Se você entrar com o Google, recebemos seu nome,
              e-mail e foto da conta Google.
            </>,
            <>
              <b>Perfil:</b> data de nascimento, tipo de pele, preocupações com a
              pele e foto de perfil, se você enviar.
            </>,
            <>
              <b>Coleção:</b> produtos que você cadastra (nome, marca, categoria,
              fotos, datas de validade e abertura, observações e favoritos).
            </>,
            <>
              <b>Rotina e pele:</b> rotinas registradas, produtos usados,
              anotações e o estado da pele que você informa a cada dia.
            </>,
            <>
              <b>Procedimentos:</b> procedimentos estéticos, datas, profissional
              ou clínica e observações que você registra.
            </>,
            <>
              <b>Notificações:</b> se você ativar, guardamos a inscrição do seu
              aparelho para envio de notificações, seus horários preferidos e
              seu fuso horário.
            </>,
            <>
              <b>Uso do site:</b> métricas de acesso anônimas e agregadas (como
              páginas visitadas), sem cookies de rastreamento.
            </>
          ]}
        />
      </LegalSection>

      <LegalSection title="2. Dados sensíveis">
        <p>
          Informações sobre a sua pele e sobre procedimentos estéticos podem ser
          consideradas dados de saúde, que a LGPD trata como sensíveis. Esses
          dados são informados por você, de forma voluntária, e usados apenas
          para o funcionamento do app para você. Ao registrá-los, você consente
          com esse uso. Você pode apagá-los a qualquer momento.
        </p>
      </LegalSection>

      <LegalSection title="3. Para que usamos os dados">
        <LegalList
          items={[
            'Criar e manter sua conta e permitir o acesso ao app.',
            'Mostrar sua coleção, rotinas, procedimentos, favoritos e resumos.',
            'Enviar lembretes de rotina, sequência, validade de produtos e procedimentos, quando você ativar as notificações.',
            'Manter o app seguro, corrigir erros e entender como ele é usado, de forma agregada, para melhorá-lo.'
          ]}
        />
        <p>
          Não vendemos seus dados e não os usamos para publicidade de terceiros.
        </p>
      </LegalSection>

      <LegalSection title="4. Com quem compartilhamos">
        <p>
          Apenas com os serviços necessários para o app funcionar, que tratam os
          dados em nosso nome:
        </p>
        <LegalList
          items={[
            <>
              <b>Supabase:</b> banco de dados, login e armazenamento de fotos.
            </>,
            <>
              <b>Vercel:</b> hospedagem do site e métricas de acesso anônimas.
            </>,
            <>
              <b>Google:</b> somente se você escolher entrar com a conta Google.
            </>,
            <>
              <b>Google Gemini:</b> quando você usa a leitura por foto no
              cadastro de produto, a foto da embalagem é enviada ao Gemini para
              ler marca e nome. O Google pode usar esse conteúdo para melhorar os
              serviços dele, então evite fotografar documentos ou pessoas.
            </>,
            <>
              <b>Serper e SerpApi:</b> na mesma leitura por foto, recebem só a
              marca e o nome lidos do produto, para buscar uma foto dele na
              internet.
            </>,
            <>
              <b>Serviços de notificação</b> do seu navegador ou sistema (como
              Apple e Google): recebem apenas o conteúdo das notificações
              enviadas a você.
            </>
          ]}
        />
        <p>
          Alguns desses serviços podem armazenar dados fora do Brasil. Nesses
          casos, a transferência segue as regras da LGPD.
        </p>
      </LegalSection>

      <LegalSection title="5. Por quanto tempo guardamos">
        <p>
          Guardamos seus dados enquanto sua conta existir. Ao excluir sua conta
          (em Meu perfil › Editar informações), apagamos na hora seus registros,
          fotos e preferências, exceto o que a lei nos obrigue a manter por
          algum tempo.
        </p>
      </LegalSection>

      <LegalSection title="6. Seus direitos">
        <p>Pela LGPD, você pode, a qualquer momento:</p>
        <LegalList
          items={[
            'confirmar se tratamos seus dados e ter acesso a eles;',
            'corrigir dados incompletos ou desatualizados;',
            'excluir seus dados e sua conta, direto no app ou por e-mail;',
            'pedir uma cópia dos seus dados (portabilidade);',
            'revogar seu consentimento, por exemplo desativando as notificações ou apagando registros.'
          ]}
        />
        <p>
          Grande parte disso você faz direto no app. Para o resto, escreva para{' '}
          <ContactEmail />.
        </p>
      </LegalSection>

      <LegalSection title="7. Segurança">
        <p>
          Seus dados ficam protegidos por login e por regras que garantem que
          cada pessoa acesse apenas os próprios registros. A conexão com o app é
          criptografada. Nenhum sistema é totalmente imune a falhas, mas
          trabalhamos para proteger suas informações.
        </p>
      </LegalSection>

      <LegalSection title="8. Menores de idade">
        <p>
          O app não é voltado a crianças. Se você tem menos de 18 anos, use-o com
          o conhecimento e a autorização de um responsável.
        </p>
      </LegalSection>

      <LegalSection title="9. Mudanças nesta política">
        <p>
          Podemos atualizar esta política. Quando a mudança for importante,
          avisaremos no app. A data no topo indica a versão atual. Veja também
          os nossos{' '}
          <Link
            href={TERMS_PATH}
            className="font-semibold text-[#3a6b4d] underline underline-offset-2"
          >
            Termos de uso
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="10. Contato">
        <p>
          Dúvidas ou pedidos sobre seus dados: <ContactEmail />.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
