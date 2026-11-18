import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ContactEmail,
  LegalList,
  LegalPage,
  LegalSection
} from '@/components/legal/LegalPage'
import { SITE_NAME } from '@/lib/site'
import { PRIVACY_PATH } from '@/lib/legal'

export const metadata: Metadata = {
  title: 'Termos de uso',
  description: `As regras de uso do ${SITE_NAME}.`
}

export default function TermsPage() {
  return (
    <LegalPage
      title="Termos de uso"
      intro={
        <p>
          Estes termos definem as regras de uso do {SITE_NAME} (WMS). Ao criar
          uma conta ou usar o app, você concorda com eles.
        </p>
      }
    >
      <LegalSection title="1. O que é o app">
        <p>
          O WMS ajuda você a organizar seus produtos de skincare, registrar suas
          rotinas, acompanhar como sua pele está e anotar seus procedimentos
          estéticos.
        </p>
      </LegalSection>

      <LegalSection title="2. Não é orientação médica">
        <p>
          O app é uma ferramenta de organização. As informações e lembretes não
          substituem a avaliação de um dermatologista ou de outro profissional
          de saúde. Antes de iniciar, mudar ou combinar tratamentos, procure um
          profissional.
        </p>
      </LegalSection>

      <LegalSection title="3. Sua conta">
        <LegalList
          items={[
            'Informe dados verdadeiros ao criar a conta.',
            'Mantenha sua senha em segredo; você é responsável pelo que for feito com a sua conta.',
            'Se você tem menos de 18 anos, use o app com a autorização de um responsável.'
          ]}
        />
      </LegalSection>

      <LegalSection title="4. Seu conteúdo">
        <p>
          Os produtos, fotos, anotações e demais registros que você cria
          continuam sendo seus. Você nos autoriza apenas a armazená-los e
          exibi-los para você, para que o app funcione. Envie somente fotos e
          conteúdos que você tenha o direito de usar.
        </p>
      </LegalSection>

      <LegalSection title="5. Uso adequado">
        <p>Não é permitido:</p>
        <LegalList
          items={[
            'tentar acessar dados de outras pessoas ou burlar a segurança do app;',
            'usar o app para enviar conteúdo ilegal, ofensivo ou que viole direitos de terceiros;',
            'sobrecarregar, copiar ou usar o app de forma automatizada sem autorização.'
          ]}
        />
        <p>
          Contas que descumprirem estas regras podem ser suspensas ou
          encerradas.
        </p>
      </LegalSection>

      <LegalSection title="6. Disponibilidade">
        <p>
          Trabalhamos para manter o app estável, mas ele pode passar por
          instabilidades, manutenções e mudanças de funcionalidades. O app é
          oferecido como está, sem garantia de funcionamento ininterrupto.
          Recomendamos não depender apenas dele para informações importantes,
          como datas de procedimentos.
        </p>
      </LegalSection>

      <LegalSection title="7. Planos e preços">
        <p>
          Hoje o uso do app é gratuito. Se no futuro houver recursos pagos, as
          condições serão apresentadas com clareza antes de qualquer cobrança.
        </p>
      </LegalSection>

      <LegalSection title="8. Encerramento">
        <p>
          Você pode parar de usar o app e excluir sua conta a qualquer momento,
          em <b>Meu perfil › Editar informações › Excluir minha conta</b>, ou
          escrevendo para <ContactEmail />.
        </p>
      </LegalSection>

      <LegalSection title="9. Privacidade">
        <p>
          O tratamento dos seus dados segue a nossa{' '}
          <Link
            href={PRIVACY_PATH}
            className="font-semibold text-[#3a6b4d] underline underline-offset-2"
          >
            Política de privacidade
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="10. Mudanças nestes termos">
        <p>
          Podemos atualizar estes termos. Quando a mudança for importante,
          avisaremos no app. Continuar usando o app depois disso significa
          concordar com a nova versão.
        </p>
      </LegalSection>

      <LegalSection title="11. Lei aplicável">
        <p>
          Estes termos seguem as leis do Brasil, incluindo o Código de Defesa do
          Consumidor. Eventuais conflitos podem ser resolvidos no foro do seu
          domicílio.
        </p>
      </LegalSection>

      <LegalSection title="12. Contato">
        <p>
          Dúvidas sobre estes termos: <ContactEmail />.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
