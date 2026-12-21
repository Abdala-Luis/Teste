# AchaAqui

Portal local de classificados e diretório de serviços, com interface pública e painel de gestão.

## Requisitos

- Docker Desktop com Docker Compose.

## Executar

Na raiz do projeto, configure o ambiente local (o arquivo `.env` não é versionado):

```powershell
Copy-Item .env.example .env
```

Depois execute:

```powershell
docker compose up -d --build
```

- Portal: <http://localhost:3100>
- API: <http://localhost:4000>

Para parar:

```powershell
docker compose down
```

O envio de email inicia em modo de registo. Configure SMTP no `.env` quando tiver credenciais próprias.