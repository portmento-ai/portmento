# Portmento

Portmento is a platform for configuring, running, and evaluating AI agents across enterprise systems.

Portmento addresses a practical question: how can an agent act across a warehouse management system, an ERP, and self-hosted applications using the permissions of the person asking?

The approach is to configure agents through prompts, skills, and tools, without requiring users to start a code repository or build their own agent harness. A runtime surrounds those agents with enterprise integrations and operational controls.

## Platform goals

- **User-scoped actions:** carry the calling user's identity into tool execution, exchanging credentials for system-specific tokens where needed.
- **Configurable agents:** evolve prompts, skills, tools, and context as models improve.
- **Managed execution:** provide infrastructure for tool calling, monitoring, guardrails, alignment, and alerting.
- **Measured improvement:** turn production outcomes and failures into evaluation scenarios, version changes, and compare quality and cost before release.

These describe the platform's direction; implementation and operational readiness vary by component.

## Repository layout

| Directory | Purpose |
| --- | --- |
| [`apps/control-plane/`](apps/control-plane/) | Java/Spring backend for agent configuration, integrations, sessions, and evaluations. |
| [`apps/control-plane-ui/`](apps/control-plane-ui/) | Next.js administration application. |
| [`apps/agent-runtime/`](apps/agent-runtime/) | Python agent execution runtime and enterprise tool integrations. |
| [`apps/agent-middleware/`](apps/agent-middleware/) | Fastify bridge between CopilotKit clients and the agent runtime. |
| [`packages/agent-ui/`](packages/agent-ui/) | React SDK for embedding Portmento agents in applications. |
| [`evals/`](evals/) | Evaluation runner and local evaluation workflows. |
| [`infra/`](infra/) | Terraform infrastructure modules and environment definitions. |
| [`apps/marketing-website/`](apps/marketing-website/) | Public-facing Next.js website. |

## Development

Each component retains its own dependencies, build tools, and deployment boundary. Run commands from that component's directory; there is no shared dependency installation or root build yet.

- **Node.js applications and SDK:** run `npm ci`, then the appropriate script from the component's `package.json`. See component READMEs for configuration.
- **Control plane:** use the Maven wrapper in `apps/control-plane/` (`./mvnw test` or `./mvnw spring-boot:run`) with the required Java toolchain and database configuration.
- **Agent runtime:** install `apps/agent-runtime/requirements.txt` into a Python virtual environment and configure runtime credentials locally.
- **Infrastructure:** consult the environment and module READMEs under `infra/` before planning changes.
- **Evaluations:** run `run_evals.py` from `evals/`, supply local CSV inputs, and set `PORTMENTO_EVAL_TOKEN` in the environment. Review the runner's endpoint and tenant settings for your environment. CSV datasets and results are excluded from Git because they may contain production data.

Keep credentials in local environment configuration or a secret manager. Environment files, Terraform state, local datasets, and build artifacts are excluded from this repository.

## Releases and deployment

A shared repository allows related product changes to be reviewed together. Services still deploy independently, and `@portmento/agent-ui` retains its own package version and npm release lifecycle.

Existing workflow definitions remain under their component directories as migration references. GitHub Actions only discovers workflows in the root `.github/workflows/` directory; deployment and publishing workflows must be adapted to monorepo paths and configured with the appropriate secrets and repository permissions before use.

## Migration

This repository begins with a snapshot of the current working files from the component repositories, including local source changes. Earlier commit histories remain in the original repositories. Original local Git metadata and migration records are retained in the ignored `.monorepo-backup/` directory; they are not required by a fresh clone.

## License

Copyright 2026 Portmento. Licensed under the [Apache License 2.0](LICENSE). Third-party dependencies retain their respective licenses.
