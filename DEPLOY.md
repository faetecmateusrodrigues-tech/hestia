# Deploy gratuito para demonstração

Caminho recomendado: **Render Free (Docker) + Neon Free (Postgres)**.

O mesmo container serve a API e o frontend compilado. Isso mantém tudo no mesmo
domínio, então o cookie de sessão `HttpOnly` e o cookie CSRF funcionam sem CORS
nem proxy.

## Limites do plano gratuito

- **Render:** 512 MB de RAM, dorme após 15 minutos sem acesso, ~1 minuto para
  acordar, 750 horas por mês, sem cartão de crédito.
- **Neon:** Postgres gratuito, sem cartão, com auto-suspend e limites de
  armazenamento/computação do plano Free.
- Não use o Postgres free do Render: ele expira 30 dias após a criação.

## 1. Criar o banco no Neon

1. Crie uma conta em <https://neon.tech> e um projeto.
2. Copie a connection string do banco.
3. Troque o esquema para o driver `psycopg`:

```env
DATABASE_URL=postgresql+psycopg://usuario:senha@host.neon.tech/banco?sslmode=require
```

## 2. Fazer o deploy no Render

### Opção A — Blueprint (`render.yaml`)

1. Suba este repositório no GitHub.
2. No Render: **New → Blueprint** e selecione o repositório.
3. O Render lê o `render.yaml` e pede os valores marcados com `sync: false`.
4. Preencha e confirme o deploy.

### Opção B — manual

1. **New → Web Service** e selecione o repositório.
2. Runtime: **Docker**.
3. Instance type: **Free**.
4. Health check path: `/api/health`.

## 3. Variáveis de ambiente

| Variável | Valor |
| --- | --- |
| `ENVIRONMENT` | `production` |
| `DATABASE_URL` | connection string do Neon com `postgresql+psycopg://` |
| `JWT_SECRET` | string aleatória com 32+ caracteres |
| `ACCESS_TOKEN_MINUTES` | `480` |
| `FRONTEND_ORIGIN` | URL final do serviço, ex.: `https://hestia.onrender.com` |
| `COOKIE_SECURE` | `true` |
| `SUPER_ADMIN_EMAIL` | e-mail do síndico |
| `SUPER_ADMIN_NAME` | nome exibido do síndico |
| `SUPER_ADMIN_PASSWORD` | senha forte do síndico |
| `SEED_DEMO` | `true` para criar os dados de demonstração |
| `DEMO_PASSWORD` | senha dos usuários de demonstração |
| `AUTO_MIGRATE` | `false` (o container já roda `app.cli init` antes de subir) |

`FRONTEND_ORIGIN` só é conhecido depois do primeiro deploy. Se usar o
Blueprint, coloque a URL provável e atualize depois que o Render informar o
domínio final.

## 4. Primeiro acesso

O container executa `python -m app.cli init` antes de subir a API. Isso:

- aplica as migrações do Alembic;
- cria o `SUPER_ADMIN` (síndico) se o banco estiver vazio;
- insere os dados de demonstração se `SEED_DEMO=true`.

Entre com `SUPER_ADMIN_EMAIL` e `SUPER_ADMIN_PASSWORD` para acessar como
**síndico**. O síndico tem acesso a todos os módulos, cria administradores e vê
a auditoria. Os usuários de demonstração criados pelo seed usam `DEMO_PASSWORD`:

- `admin@hestia.local` — síndico (conta principal, cria administradores)
- `administrador@hestia.local` — administrador (gestão, sem criar administradores)
- `portaria@hestia.local` — portaria
- `ana@hestia.local`, `carlos@hestia.local`, `mariana@hestia.local` — moradores

Em instalações antigas, a migração renomeia automaticamente a conta de
demonstração `sindico@hestia.local` para `administrador@hestia.local`.

O seed nunca sobrescreve um banco que já tem dados.

## 5. Testar a imagem localmente

```sh
docker build -t hestia-demo .
docker run --rm -p 8080:8080 \
  -e PORT=8080 \
  -e JWT_SECRET=uma-string-aleatoria-com-32-caracteres \
  -e SUPER_ADMIN_PASSWORD=senha-do-admin \
  -e DEMO_PASSWORD=senha-demo \
  hestia-demo
```

Abra <http://localhost:8080>. Sem `DATABASE_URL`, o container usa SQLite
temporário e recria os dados a cada início.

## 6. Problemas comuns

- **Primeira requisição lenta:** é o cold start do Render. Aguarde ~1 minuto.
- **Login não mantém a sessão:** confirme `COOKIE_SECURE=true` e
  `FRONTEND_ORIGIN` exatamente igual à URL acessada (com `https://`).
- **Erro de conexão com o banco:** confira `?sslmode=require` e se a URL usa
  `postgresql+psycopg://`.
- **Página em branco em rotas internas:** o `SPAStaticFiles` em
  `backend/app/static_files.py` devolve o `index.html`; verifique se o build do
  frontend entrou na imagem (`/app/dist`).
- **Dados sumiram:** em SQLite no Render o disco é efêmero. Use o Neon.

## Alternativa sem sleep: Oracle Cloud Always Free

Se o cold start atrapalhar a demonstração, a Oracle oferece uma VM ARM Always
Free (atualmente 2 OCPUs, 12 GB de RAM e 200 GB de disco). Nela dá para rodar o
mesmo Docker com SQLite em volume persistente, sem dormir. Exige cartão apenas
para verificação da conta e tem configuração mais trabalhosa.
