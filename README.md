# Project Master

## Requisitos

- Docker Desktop com Docker Compose.

## Executar

Na raiz do projecto:

```powershell
Copy-Item .env.example .env
docker compose up -d --build
```

- Frontend: <http://localhost:3100>
- API: <http://localhost:4000>

Para parar:

```powershell
docker compose down
```
