# Testes de ponta a ponta (Playwright)

Rodam o sistema de verdade no navegador. Cobrem o login, as permissões de cada perfil
e os quatro fluxos que a animação do login mostra (encomenda, reserva, visitante, aviso).

## Antes de rodar

1. Banco de desenvolvimento com os dados de demonstração (`SEED_DEMO=true`).
   **Não rode contra um banco com dados reais:** os testes criam encomendas, reservas,
   visitas e avisos.
2. Passwords das contas de demonstração, como variáveis de ambiente:

   | Variável | O que é |
   | --- | --- |
   | `E2E_ADMIN_PASSWORD` | senha do super administrador (`SUPER_ADMIN_PASSWORD`) |
   | `E2E_DEMO_PASSWORD` | senha do porteiro e do morador de demonstração (`DEMO_PASSWORD`) |
   | `E2E_ADMIN_EMAIL`, `E2E_PORTER_EMAIL`, `E2E_RESIDENT_EMAIL` | opcionais; padrão `admin@`, `portaria@` e `ana@hestia.local` |
   | `E2E_BASE_URL` | opcional; use para testar um servidor já no ar |

3. Primeira vez: `pnpm exec playwright install chromium`.

## Rodar

```bash
E2E_ADMIN_PASSWORD=... E2E_DEMO_PASSWORD=... pnpm test:e2e
pnpm test:e2e --project=mobile        # só celular
pnpm test:e2e:ui                       # modo interativo
pnpm exec playwright show-report       # relatório do último run
```

Sem as senhas, os testes que precisam de login são pulados e o resto roda.

## A animação do login e estes testes

`src/features/auth/showcase/labels.ts` guarda os textos que a animação digita e clica.
`showcase-flows.e2e.ts` usa os mesmos textos no sistema real, e
`src/features/auth/showcase/labels.test.ts` confere que eles ainda existem nas telas.
Se alguém renomear um botão, um desses testes falha e avisa que a animação precisa
do mesmo ajuste.
