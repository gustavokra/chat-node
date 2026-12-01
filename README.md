# Conversa — chat Node.js + PostgreSQL
Chat público em tempo real com Express, Socket.IO e PostgreSQL. Não usa IA nem API externa. A tabela é criada automaticamente.

## Local (Node.js 22+ e Docker Compose)
```bash
docker compose up -d
cp .env.example .env
npm install
npm start
```
Abra http://localhost:3000 em duas abas. Se o banco ainda estiver iniciando, execute npm start novamente. Para parar o banco: docker compose down (preserva o volume).

## Railway
1. Publique os arquivos em um repositório GitHub (não inclua .env).
2. Crie um projeto Railway e importe o repositório como serviço Node.js.
3. Adicione um serviço PostgreSQL ao mesmo projeto.
4. Nas variáveis do serviço Node, configure DATABASE_URL como referência à variável DATABASE_URL do serviço PostgreSQL, por exemplo `${{Postgres.DATABASE_URL}}` se o serviço se chamar Postgres.
5. Use npm start como comando de inicialização se necessário. O servidor usa a PORT fornecida pela plataforma.
6. Gere um domínio público no serviço Node. Teste /health e o chat em duas abas.

## Limites
Demonstração educacional: sem login, mensagens públicas, nomes autodeclarados e limite simples por conexão. Não use para dados privados. Antes de uso real, implemente autenticação, moderação, limites globais, backups e política de retenção. O histórico inicial carrega as últimas 100 mensagens; todas permanecem no PostgreSQL.
