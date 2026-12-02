# Portmento Agent Middleware

Fastify middleware that bridges CopilotKit frontend clients to an AgnoAgent backend.

## How it works

Each request to `POST /copilotkit` (configurable) reads per-request headers, builds a `CopilotRuntime` with an `AgnoAgent` pointed at your Agno server, and proxies the CopilotKit protocol — including streaming — to it.

## Environment variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `AGNO_URL` | **yes** | — | Base URL of your Agno agent server |
| `PORT` | no | `4000` | Port to listen on |
| `HOST` | no | `0.0.0.0` | Host to bind |
| `ENDPOINT` | no | `/copilotkit` | CopilotKit endpoint path |
| `CORS_ORIGIN` | no | `*` | Allowed CORS origin(s) |

## Development

```bash
cp .env.example .env   # fill in AGNO_URL
npm install
npm run dev
```

## Production

```bash
npm run build
npm start
```

## Docker

```bash
docker build -t portmento-agent-middleware .
docker run -p 4000:4000 -e AGNO_URL=https://your-agno-server portmento-agent-middleware
```

## Request headers (forwarded to AgnoAgent)

| Header | Description |
|---|---|
| `Portmento-Key` | Publishable API key |
| `Authorization` | Bearer token (preferred) |
| `X-Agent-Id` | Agent identifier (defaults to `my_agent`) |
| `X-Portmento-Token` | Legacy bearer token (transitional) |
