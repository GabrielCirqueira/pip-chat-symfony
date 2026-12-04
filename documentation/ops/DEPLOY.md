A seguir está um tutorial/relatório completo (nível “do zero ao deploy automático”) para hospedar uma aplicação web moderna **Full Stack (Symfony/PHP + Frontend Vite/React + MySQL)** em uma **VPS com Docker**, com **Nginx como reverse proxy**, **domínio + SSL**, e **pipeline de deploy automático** (GitHub Actions). Inclui também uma seção de **erros comuns** que aparecem exatamente nesse tipo de projeto e como resolver sem perder tempo.

---

## 1) Visão geral da arquitetura (produção)

### Objetivo final

Você quer acessar:

* `https://app.seudominio.com`

Com:

* Nginx (no host da VPS) recebendo HTTPS/443
* Nginx repassando para o container do app (porta interna, ex.: 8085 → 80)
* Banco MySQL rodando em container com volume persistente
* Chaves JWT persistentes em volume (se usar JWT)
* Deploy automático: `push` na `main` → GitHub Actions → SSH na VPS → `git pull` → `docker compose up -d --build` → migrations

**Por que assim?**
Porque é o padrão prático/profissional em VPS: o host fica responsável por TLS e roteamento (Nginx), e a aplicação roda isolada em containers.

**Docs base:**

* Docker Compose em produção: [https://docs.docker.com/compose/production/](https://docs.docker.com/compose/production/)
* Reverse proxy Nginx: [https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/](https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/)
* Symfony deployment: [https://symfony.com/doc/current/deployment.html](https://symfony.com/doc/current/deployment.html)

---

## 2) Pré-requisitos

### Você precisa ter

* Uma VPS (Ubuntu recomendado)
* Um domínio gerenciado por você (Cloudflare, RegistroBR, etc.)
* Um repositório no GitHub com o projeto

### Convenções usadas no tutorial

* Pasta do projeto na VPS: `/var/www/app`
* Subdomínio: `app.seudominio.com`
* Docker Compose de produção: `devops/docker-compose.prod.yaml`
* Dockerfile de produção: `Dockerfile.prod`

---

## 3) Preparar a VPS (SO, firewall e pacotes base)

### Atualizar sistema e instalar utilitários

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y ca-certificates curl gnupg git ufw
```

### Firewall básico (UFW)

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

Docs:

* UFW: [https://help.ubuntu.com/community/UFW](https://help.ubuntu.com/community/UFW)

---

## 4) Instalar Docker + Docker Compose (plugin)

Instalação padrão (Ubuntu):

```bash
sudo install -m 0755 -d /etc/apt/keyrings

curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
 | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo \
"deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
https://download.docker.com/linux/ubuntu \
$(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
| sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update

sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

sudo systemctl enable --now docker
docker --version
docker compose version
```

Docs:

* Docker Engine (Ubuntu): [https://docs.docker.com/engine/install/ubuntu/](https://docs.docker.com/engine/install/ubuntu/)
* Docker Compose plugin: [https://docs.docker.com/compose/install/](https://docs.docker.com/compose/install/)

---

## 5) DNS: criar subdomínio apontando para a VPS

No painel DNS do seu domínio, crie:

* Tipo: `A`
* Nome/Host: `app`
* Valor: `IP_DA_SUA_VPS`

Resultado:

* `app.seudominio.com` → IP da VPS

Docs:

* Conceitos de records: [https://www.cloudflare.com/learning/dns/dns-records/](https://www.cloudflare.com/learning/dns/dns-records/)

---

## 6) Nginx no host: reverse proxy para o container

### Instalar Nginx

```bash
sudo apt install -y nginx
sudo systemctl enable --now nginx
```

### Criar arquivo de site

```bash
sudo nano /etc/nginx/sites-available/app
```

Conteúdo (HTTP por enquanto):

```nginx
server {
    server_name app.seudominio.com;

    location / {
        proxy_pass http://127.0.0.1:8085;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Ativar:

```bash
sudo ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app
sudo nginx -t
sudo systemctl reload nginx
```

Docs:

* Reverse proxy Nginx: [https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/](https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/)

---

## 7) SSL com Let’s Encrypt (Certbot)

### Instalar Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
```

### Gerar certificado

```bash
sudo certbot --nginx -d app.seudominio.com
```

Ele ajusta automaticamente o Nginx para HTTPS e renova.

Testar renovação:

```bash
sudo certbot renew --dry-run
```

Docs:

* Certbot Nginx: [https://certbot.eff.org/instructions](https://certbot.eff.org/instructions)

---

## 8) Estrutura do projeto: separando DEV e PROD

Em projetos com Docker, **DEV e PROD não podem ser o mesmo compose**.
No DEV você tem:

* volumes montando código
* Vite `npm run dev`
* portas expostas para debug

Na PROD você precisa:

* build fechado
* sem volumes montando código do host
* sem Vite dev server
* Nginx host apontando pro container

Docs:

* Compose produção: [https://docs.docker.com/compose/production/](https://docs.docker.com/compose/production/)

---

## 9) docker-compose.prod.yaml (produção)

O arquivo real é `devops/docker-compose.prod.yaml` (projeto `pip-chart-prod`):

| Serviço | Container | Detalhes |
| :--- | :--- | :--- |
| `symfony` | `pip_chart_symfony_prod` | Build de `devops/php/Dockerfile.prod`; porta `127.0.0.1:${DEPLOY_PORT:-8080}:80`; `env_file: ../.env`; volume `jwt_keys:/var/www/html/config/jwt`; healthcheck em `/api/v1/health` (`start_period` de 300 s); sobe só quando o banco está saudável |
| `database` | `pip_chart_database_prod` | `mysql:8.3`; volume `db_data_prod`; healthcheck com `mysqladmin ping`; sem porta publicada |

### Pontos críticos

* **O banco não expõe porta**: só a aplicação o enxerga, pela rede `app_net`.
* A porta da aplicação fica presa ao `127.0.0.1` do host; quem fala com a internet é o Nginx do host.
* `db_data_prod` guarda os dados; `jwt_keys` guarda as chaves JWT entre deploys (sem ele, cada rebuild gerava chaves novas e derrubava todas as sessões).

Docs:

* Compose networking: [https://docs.docker.com/compose/networking/](https://docs.docker.com/compose/networking/)
* MySQL image env vars: [https://hub.docker.com/_/mysql](https://hub.docker.com/_/mysql)

---

## 10) Variáveis (.env) em produção sem bagunça

### Regra prática

* Use `.env` dentro do container para o Symfony (se você optar pelo fluxo “arquivo”).
* Use `.env.prod.example` no GitHub (sem segredos).
* Crie `.env` real **somente na VPS** (com segredos).

Docs:

* Symfony env vars: [https://symfony.com/doc/current/configuration.html#configuration-based-on-environment-variables](https://symfony.com/doc/current/configuration.html#configuration-based-on-environment-variables)
* Boas práticas: [https://symfony.com/doc/current/best_practices.html#use-environment-variables-for-infrastructure-configuration](https://symfony.com/doc/current/best_practices.html#use-environment-variables-for-infrastructure-configuration)

### Exemplo de `.env` de produção (na VPS)

```env
APP_ENV=prod
APP_DEBUG=0
APP_SECRET=UMA_STRING_FORTE

DB_ROOT_PASSWORD=uma_senha_forte
DB_NAME=app
DB_USER=app
DB_PASSWORD=uma_senha_forte

DATABASE_URL="mysql://app:uma_senha_forte@database:3306/app?serverVersion=8.3&charset=utf8mb4"

JWT_SECRET_KEY=%kernel.project_dir%/config/jwt/private.pem
JWT_PUBLIC_KEY=%kernel.project_dir%/config/jwt/public.pem
JWT_PASSPHRASE=uma_passphrase_compatível

CORS_ALLOW_ORIGIN='^https://seu-dominio\.com$'
TRUSTED_PROXIES=127.0.0.1,REMOTE_ADDR
```

> Importante: no Docker, `database` é o nome do serviço (hostname).
> Docs:

* Doctrine config: [https://symfony.com/doc/current/doctrine.html#configuring-the-database](https://symfony.com/doc/current/doctrine.html#configuring-the-database)

---

## 11) Dockerfile.prod (multi-stage: build frontend + build PHP)

`devops/php/Dockerfile.prod` tem três estágios:

1. **builder** (`php:8.4-fpm-alpine`): `composer install --no-dev --optimize-autoloader` e cópia do código.
2. **frontend-builder** (`node:22-alpine`): `npm ci` e `npm run build`, gerando `public/build/`.
3. **imagem final** (`php:8.4-fpm-alpine`): PHP-FPM, Nginx interno (`nginx-internal.conf`, porta 80 → FPM em `127.0.0.1:9000`) e Supervisord gerenciando os dois. Configuração em `php.prod.ini` (opcache) e `www.conf` (`clear_env = no`, para o FPM enxergar as variáveis do container).

O entrypoint é `devops/bootstrap.sh`: gera as chaves JWT se ainda não existirem no volume, espera o banco, roda as migrations e aquece o cache antes de subir o Supervisord.

Build manual, para conferir a imagem:

```bash
docker build -f devops/php/Dockerfile.prod -t pipchat-prod .
```

---

## 12) .dockerignore (não quebrar o build)

A imagem usa `devops/php/Dockerfile.prod.dockerignore`, que fica ao lado do Dockerfile e vale só para ele (recurso do BuildKit, padrão no `docker compose build`). Não existe `.dockerignore` na raiz.

Ele tira do contexto:

* `.git`, `node_modules`, `vendor`, `var`, `public/build`: o build reinstala tudo. Sem isso, o `COPY . .` sobrescrevia o `vendor` de produção (`--no-dev`) pelo de desenvolvimento.
* `.env` e `.env.*`: os segredos ficam fora das camadas da imagem e entram só pelo `env_file` do compose. O entrypoint cria um `.env` mínimo para o Symfony Runtime.
* `config/jwt/*.pem`: as chaves são geradas no primeiro boot e ficam no volume `jwt_keys`, então sobrevivem a novos deploys sem derrubar sessões.
* `documentation`.

`devops/` **não** pode ser ignorado: o Dockerfile copia `php.prod.ini`, `www.conf`, `nginx-internal.conf` e `bootstrap.sh` de lá. Por isso o modelo antigo em `.tooling/docker/.dockerignore`, que ignora `devops/`, não serve para esta imagem.

Docs:

* .dockerignore por Dockerfile: [https://docs.docker.com/build/concepts/context/#filename-and-location](https://docs.docker.com/build/concepts/context/#filename-and-location)

---

## 13) Subir em produção pela primeira vez

Na VPS, com Docker, git, openssl e curl instalados:

```bash
git clone https://github.com/SEU_USUARIO/SEU_REPO.git /var/www/pipchat
cd /var/www/pipchat
bash scripts/deploy.sh
```

O script pergunta domínio, banco e e-mail, gera o `.env` com segredos aleatórios (`APP_SECRET`, `JWT_PASSPHRASE`, senhas do banco, `CORS_ALLOW_ORIGIN` ancorado no domínio, `TRUSTED_PROXIES`), builda a imagem, sobe o banco e a aplicação, e confere o `/api/v1/health`. Se falhar no meio, rodar de novo continua de onde parou (`.deploy-progress`).

As migrations rodam sozinhas no boot do container. Para rodar à mão:

```bash
docker exec -it pip_chart_symfony_prod php bin/console doctrine:migrations:migrate --no-interaction
```

Atualizações depois do primeiro deploy: `bash scripts/update.sh`. Ele sempre refaz a imagem com cache, porque o código PHP e o build do React vão dentro dela; só as camadas afetadas pelo que mudou são refeitas.

### Dev e produção na mesma VPS

O `deploy.sh` grava o `.env` de produção na raiz do projeto. Se o ambiente de dev roda na mesma máquina, **não** faça o deploy na pasta de dev: o `.env` dela seria trocado pelo de produção. Use um clone só para produção:

| Ambiente | Pasta | Containers | Porta |
| :--- | :--- | :--- | :--- |
| Dev | `/var/www/pip-chat-symfony` | `pip_chart_*` | 3010–3013 |
| Produção | `/var/www/pipchat-prod` (clone do `main`) | `pip_chart_*_prod` | `127.0.0.1:8090` |

O fluxo fica: commit e push na pasta de dev, depois `cd /var/www/pipchat-prod && bash scripts/update.sh`.

Docs:

* Doctrine migrations: [https://symfony.com/bundles/DoctrineMigrationsBundle/current/index.html](https://symfony.com/bundles/DoctrineMigrationsBundle/current/index.html)

---

## 14) JWT em produção: evitar “bad decrypt” e perda de chaves

### Problema clássico

O login funciona, mas gerar token dá 500 com:

* `JWTEncodeFailureException`
* `bad decrypt`

Isso significa:

* passphrase no `.env` ≠ passphrase usada para gerar a private key

### Solução correta

Gerar as chaves uma vez e persistir (volume `jwt_keys`):

Com Lexik:

```bash
docker exec -it pip_chart_symfony_prod php bin/console lexik:jwt:generate-keypair
```

Docs:

* LexikJWT: [https://symfony.com/bundles/LexikJWTAuthenticationBundle/current/index.html](https://symfony.com/bundles/LexikJWTAuthenticationBundle/current/index.html)

---

## 15) Permissões Symfony (o “500 de cache”)

Erro típico:

* `Permission denied` ao criar/renomear arquivos em `var/cache/prod`

Causa:

* `var/` criado como root
* PHP-FPM rodando como `www-data`

No PipChat isso não deve acontecer: o `bootstrap.sh` roda todos os comandos do console (espera do banco, migrations e `cache:warmup`) como `www-data` pela função `console()`. Antes, as migrations rodavam como root e criavam `var/cache/prod` como root, e o warmup seguinte falhava com `Permission denied`. Se o erro aparecer mesmo assim (por exemplo, depois de um `docker exec` como root), corrija assim:

Correção imediata:

```bash
docker exec -it pip_chart_symfony_prod bash -lc "rm -rf var/cache/* var/log/* && chown -R www-data:www-data var && chmod -R 775 var"
docker restart pip_chart_symfony_prod
```

Docs:

* Symfony file permissions: [https://symfony.com/doc/current/setup/file_permissions.html](https://symfony.com/doc/current/setup/file_permissions.html)

---

## 16) CORS em produção (quando aparece e como matar de vez)

### Causa mais comum

Frontend aponta para `http://localhost:xxxx` em produção.

Solução:

* Em produção, use a mesma origem:

  * `fetch('/api/...')`
  * ou `VITE_API_URL=/api`

Assim você evita CORS completamente.

### Regex de origem (obrigatório)

O `nelmio_cors` está com `origin_regex: true`, então `CORS_ALLOW_ORIGIN` é uma **regex**, e sem âncoras ela casa com qualquer origem que *contenha* o domínio. `https://pipchat.com` aceitaria `https://pipchat.com.atacante.net`. O `scripts/deploy.sh` já grava a forma segura, com ponto escapado e âncoras:

```env
CORS_ALLOW_ORIGIN='^https://pipchat\.com$'
```

### Proxy confiável

O container só escuta em `127.0.0.1:DEPLOY_PORT`, e o Nginx do host é o único que conecta nele. Para o Symfony enxergar o IP real (rate limiting por IP) e o HTTPS (HSTS), confie nele:

```env
TRUSTED_PROXIES=127.0.0.1,REMOTE_ADDR
```

### Cabeçalhos e limites

A aplicação envia sozinha os cabeçalhos de segurança, incluindo CSP e HSTS em produção (veja `stack/BACKEND.md` › Segurança, limites e desempenho). Não repita `add_header` de segurança no Nginx do host, para não duplicar valores. O corpo máximo é 32 MB nos dois lados (`client_max_body_size` em `devops/nginx/prod.conf` e `post_max_size` em `php.prod.ini`); se mudar um, mude o outro.

Docs:

* Same-origin / CORS (MDN): [https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)

---

## 17) Deploy automático: GitHub Actions → SSH → VPS

### Estratégia

* O GitHub Actions entra via SSH na VPS
* Executa comandos:

  * `git pull`
  * `docker compose up -d --build`
  * `migrations`

### Secrets necessários no GitHub

Em `Settings → Secrets and variables → Actions`:

* `VPS_HOST` (IP)
* `VPS_USER` (ex: root ou deploy)
* `VPS_SSH_KEY` (private key)

Docs:

* Secrets: [https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions](https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions)

### Criando chave de deploy para conectar NA VPS (não é deploy key do repo)

Na VPS:

```bash
ssh-keygen -t ed25519 -C "github-actions-deploy" -f ~/.ssh/gh_actions_deploy
```

Adicione a pública no `authorized_keys`:

```bash
cat ~/.ssh/gh_actions_deploy.pub >> ~/.ssh/authorized_keys
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

Copie o conteúdo da privada para o secret `VPS_SSH_KEY`:

```bash
cat ~/.ssh/gh_actions_deploy
```

Docs:

* OpenSSH keys: [https://man.openbsd.org/ssh-keygen](https://man.openbsd.org/ssh-keygen)

### Workflow .github/workflows/deploy.yml

```yaml
name: Deploy

on:
  push:
    branches: [ "main" ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            set -e
            cd /var/www/app
            git pull origin main
            docker compose -f devops/docker-compose.prod.yaml up -d --build
            docker exec pip_chart_symfony_prod php bin/console doctrine:migrations:migrate --no-interaction
            docker exec pip_chart_symfony_prod bash -lc "chown -R www-data:www-data var && chmod -R 775 var"
```

Docs:

* appleboy ssh-action: [https://github.com/appleboy/ssh-action](https://github.com/appleboy/ssh-action)

### Problema comum: SSH handshake failed

Mensagem:

* `unable to authenticate`

Causas típicas:

* key no Secret colada incompleta
* `authorized_keys` sem a public key certa
* permissões erradas em `~/.ssh`
* usuário errado (root vs deploy)

Docs:

* SSH authorized_keys: [https://man.openbsd.org/sshd#AUTHORIZED_KEYS_FILE_FORMAT](https://man.openbsd.org/sshd#AUTHORIZED_KEYS_FILE_FORMAT)

### Problema comum: Host key verification

O runner do GitHub não tem `known_hosts`.
Solução mais robusta: fixar fingerprint do host no workflow (evita MITM). Você pode usar `ssh-keyscan` e configurar known_hosts antes de rodar deploy (ou usar opção de fingerprint do próprio action, se preferir).

Docs:

* known_hosts e keyscan: [https://man.openbsd.org/ssh-keyscan](https://man.openbsd.org/ssh-keyscan)

---

## 18) Melhorias para deixar o deploy “blindado” (sem derrubar site)

### 18.1 Evitar `down` no deploy

Use somente:

```bash
docker compose -f devops/docker-compose.prod.yaml up -d --build
```

Isso reduz downtime (o container antigo pode ficar até o novo subir).

Docs:

* Compose up: [https://docs.docker.com/reference/cli/docker/compose/up/](https://docs.docker.com/reference/cli/docker/compose/up/)

### 18.2 Healthcheck

Adicione healthcheck para o app e DB, e só rode migrations após DB saudável.

Docs:

* healthcheck compose: [https://docs.docker.com/compose/compose-file/compose-file-v3/#healthcheck](https://docs.docker.com/compose/compose-file/compose-file-v3/#healthcheck)

### 18.3 Rollback

Guarde o SHA anterior e permita rollback via tag de imagem ou `git checkout`.

Docs:

* Git checkout deploy patterns: [https://git-scm.com/docs/git-checkout](https://git-scm.com/docs/git-checkout)

---

## 19) Checklist final de produção

### Infra

* [ ] DNS apontando
* [ ] Nginx com server_name correto
* [ ] SSL ativo e renovação funcionando

### Docker

* [ ] `docker compose up -d --build` sobe tudo
* [ ] Volumes persistem (`db_data`, `jwt_keys`)
* [ ] Sem portas do DB expostas

### App

* [ ] `.env` correto dentro do container (ou estratégia equivalente)
* [ ] Migrations ok
* [ ] JWT ok (sem bad decrypt)
* [ ] Permissões em `var/` ok (sem permission denied)
* [ ] Assets buildados em local correto (public/build ou equivalente)

### Deploy automático

* [ ] Secrets no GitHub
* [ ] SSH autenticando sem senha
* [ ] Workflow executa script sem falhas
* [ ] Log do deploy disponível nas Actions

---

## 20) Seção de troubleshooting (os “erros que mais aparecem”)

### A) `Could not open input file: ./bin/console` durante `composer install`

Causa: rodou `composer install` antes de copiar o projeto todo; scripts tentam usar bin/console.
Soluções:

* copiar projeto antes do composer
* ou `--no-scripts` no install

Docs:

* Composer scripts: [https://getcomposer.org/doc/articles/scripts.md](https://getcomposer.org/doc/articles/scripts.md)

### B) `COPY --from=frontend /app/dist ... not found`

Causa: Vite gera em `public/build` (ou outro), não `dist`.
Solução: copiar do path real do build.
Docs:

* Vite build: [https://vitejs.dev/guide/build.html](https://vitejs.dev/guide/build.html)

### C) `CORS error`

Causa: frontend chamando localhost em produção.
Solução: usar `/api` na mesma origem.
Docs:

* CORS MDN: [https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)

### D) `SQLSTATE[HY000] [1045] Access denied`

Causa: user/pass diferente do que foi criado no primeiro boot do MySQL com volume persistente.
Solução:

* ajustar credenciais
* ou recriar volume em ambiente novo

Docs:

* MySQL image env: [https://hub.docker.com/_/mysql](https://hub.docker.com/_/mysql)

### E) `JWTEncodeFailureException bad decrypt`

Causa: passphrase diferente da usada na geração da private key.
Solução: regenerar keys com a passphrase correta e persistir em volume.

Docs:

* Lexik JWT: [https://symfony.com/bundles/LexikJWTAuthenticationBundle/current/index.html](https://symfony.com/bundles/LexikJWTAuthenticationBundle/current/index.html)

### F) `Permission denied` em `var/cache/prod`

Causa: `var/` com owner root.
Solução: limpar cache e chown para www-data.

Docs:

* Symfony permissions: [https://symfony.com/doc/current/setup/file_permissions.html](https://symfony.com/doc/current/setup/file_permissions.html)

---

## 21) Recomendação de padrão final (para não “apagar incêndio” todo deploy)

Se você quer que deploy automático seja confiável, recomendo:

1. No workflow, após `up -d --build`, rodar:

* migrations
* fix de permissão `var/`
* opcional: cache warmup

2. No Dockerfile, garantir `var/` sempre com owner correto.

3. Evitar misturar `.env.dev` e `.env` de produção no mesmo ambiente.

* VPS deve ter apenas o `.env` de produção real.

Docs:

* Symfony envs: [https://symfony.com/doc/current/configuration.html#configuration-based-on-environment-variables](https://symfony.com/doc/current/configuration.html#configuration-based-on-environment-variables)

---

## 22) Próximo nível (opcional, mas recomendado quando crescer)

* Build de imagem no GitHub → push em registry → VPS só faz pull
* Traefik em vez de Nginx manual
* Usuário `deploy` (sem root) e hardening SSH
* Observabilidade (logs centralizados)

Docs:

* GitHub Container Registry: [https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)
* Docker registries: [https://docs.docker.com/docker-hub/](https://docs.docker.com/docker-hub/)

---

Se você quiser, eu posso te entregar também um “kit pronto” com:

* `devops/docker-compose.prod.yaml` robusto (healthcheck + restart strategy)
* `Dockerfile.prod` revisado (multi-stage + perms + cache)
* `.github/workflows/deploy.yml` com known_hosts/fingerprint e logs melhores
* script `deploy.sh` na VPS para padronizar comandos

Documentação principal usada como referência ao longo do tutorial:

* Docker/Compose: [https://docs.docker.com/](https://docs.docker.com/)
* Nginx reverse proxy: [https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/](https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/)
* Certbot: [https://certbot.eff.org/](https://certbot.eff.org/)
* Symfony deploy + env vars + permissions: [https://symfony.com/doc/current/](https://symfony.com/doc/current/)
* GitHub Actions secrets: [https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions](https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions)
* appleboy ssh-action: [https://github.com/appleboy/ssh-action](https://github.com/appleboy/ssh-action)
