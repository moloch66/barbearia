# Configuração e Integração do Stripe (Barbearia SaaS)

Este documento contém todas as instruções necessárias para configurar, testar localmente e realizar o deploy do sistema de pagamentos com Stripe na aplicação **Barbearia SaaS**.

---

## 1. Dependências Instaladas

A biblioteca oficial do Stripe foi instalada no servidor:

```bash
npm install stripe
```

---

## 2. Variáveis de Ambiente

Crie ou atualize o seu arquivo `.env.local` na raiz do projeto com as seguintes variáveis:

```env
# URL base da sua aplicação (utilizado para redirecionamentos do Checkout)
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Chave pública do Stripe (visível no client-side)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_COLOQUE_SUA_CHAVE_PUBLICA_AQUI"

# Chave secreta do Stripe (NUNCA expor no client-side)
STRIPE_SECRET_KEY="sk_test_COLOQUE_SUA_CHAVE_SECRETA_AQUI"

# Segredo de assinatura do Webhook (obtido no Stripe CLI localmente ou no Dashboard em produção)
STRIPE_WEBHOOK_SECRET="whsec_COLOQUE_SEU_WEBHOOK_SECRET_AQUI"
```

### Onde obter cada chave:

1. **`STRIPE_SECRET_KEY` & `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`**:
   - Acesse o [Stripe Dashboard](https://dashboard.stripe.com/).
   - Vá em **Developers (Desenvolvedores)** → **API keys (Chaves de API)**.
   - Copie a _Publishable key_ (`pk_test_...`) e a _Secret key_ (`sk_test_...`).

2. **`STRIPE_WEBHOOK_SECRET`**:
   - **Localmente**: gerado pelo Stripe CLI ao executar `stripe listen`.
   - **Produção**: gerado no Dashboard em **Developers** → **Webhooks** ao adicionar seu endpoint.

---

## 3. Teste Local com Stripe CLI

Para testar o fluxo de pagamentos e o recebimento de webhooks na sua máquina local:

### Passo 1: Instalar o Stripe CLI

- **Windows (via Scoop/Chocolatey ou Baixar arquivo .exe)**:
  - Faça o download em: [Stripe CLI Releases](https://github.com/stripe/stripe-cli/releases) e adicione o `.exe` ao PATH do seu sistema.

### Passo 2: Autenticar no Stripe CLI

No seu terminal, rode:

```bash
stripe login
```

Pressione Enter para abrir o navegador e autorizar o acesso à sua conta de testes do Stripe.

### Passo 3: Encaminhar Webhooks para a aplicação local

Em um terminal separado, inicie o encaminhamento do webhook para a rota do Next.js:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### Passo 4: Copiar o Webhook Signing Secret

O comando acima exibirá uma linha parecida com esta:

```text
> Ready! Your webhook signing secret is whsec_1234567890abcdef...
```

Copie esse segredo (`whsec_...`) e cole na variável `STRIPE_WEBHOOK_SECRET` do seu arquivo `.env.local`.

---

## 4. Roteiro para Teste Completo Fim a Fim

1. Inicie a aplicação Next.js:
   ```bash
   npm run dev
   ```
2. Em outro terminal, certifique-se de que o Stripe CLI está ouvindo:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
3. Abra o navegador em `http://localhost:3000`.
4. Faça login com sua conta.
5. Selecione uma barbearia e escolha um serviço.
6. Escolha uma data futura e um horário disponível.
7. Clique no botão **"Reservar e pagar"**.
8. Você será redirecionado para a tela oficial do **Stripe Checkout**.
9. Utilize um cartão de teste do Stripe:
   - **Número do Cartão**: `4242 4242 4242 4242`
   - **Validade**: Qualquer data futura (ex: `12/28`)
   - **CVC**: Qualquer 3 dígitos (ex: `123`)
   - **Nome**: Teste Cliente
10. Clique em **Pagar**.
11. Ao finalizar, você será redirecionado para a tela de sucesso (`/payment/success`).
12. Verifique no terminal do Stripe CLI a confirmação do evento `checkout.session.completed` enviando `200 OK`.
13. Acesse a página **"Meus Agendamentos"** (`/bookings`) para visualizar sua reserva com status confirmado.

---

## 5. Deploy em Produção

Quando for subir a aplicação para produção (ex: Vercel, Railway, AWS):

1. **Variáveis de Ambiente**:
   - Defina `NEXT_PUBLIC_APP_URL` com o domínio real (ex: `https://suabarbearia.com.br`).
   - Substitua as chaves de teste pelas chaves de **Produção** do Stripe (`pk_live_...` e `sk_live_...`).

2. **Configuração do Webhook em Produção**:
   - No Stripe Dashboard em modo **Live**, vá em **Developers** → **Webhooks**.
   - Clique em **Add endpoint**.
   - **Endpoint URL**: `https://suabarbearia.com.br/api/stripe/webhook`
   - **Eventos a ouvir**:
     - `checkout.session.completed`
     - `checkout.session.expired`
   - Salve o endpoint e copie o **Signing secret** (`whsec_...`).
   - Adicione o segredo na variável `STRIPE_WEBHOOK_SECRET` do seu provedor de hospedagem.
