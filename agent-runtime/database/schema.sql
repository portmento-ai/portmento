create table public.tenants
(
    id         serial
        primary key,
    nano_id    text                                   not null
        unique,
    name       text                                   not null,
    slug       text                                   not null
        unique,
    is_active  boolean                  default true  not null,
    created_at timestamp with time zone default now() not null,
    updated_at timestamp with time zone
);

alter table public.tenants
    owner to app;

create index idx_tenants_active
    on public.tenants (is_active);

create table public.users
(
    id         serial
        primary key,
    nano_id    text                                            not null,
    tenant_id  integer                                         not null
        references public.tenants
            on delete cascade,
    email      text                                            not null,
    full_name  text,
    role       text                     default 'member'::text not null,
    is_active  boolean                  default true           not null,
    created_at timestamp with time zone default now()          not null,
    updated_at timestamp with time zone,
    unique (tenant_id, nano_id),
    unique (tenant_id, email)
);

alter table public.users
    owner to app;

create index idx_users_tenant_active
    on public.users (tenant_id, is_active);

create table if not exists public.tenant_publishable_keys
(
    id           serial primary key,
    nano_id      text not null unique,
    tenant_id    integer not null references public.tenants on delete cascade,

    -- Stripe-style: store the actual key string so it can be viewed again
    publishable_key text not null unique,

    -- optional metadata to help customers manage keys
    name         text,
    environment  text default 'prod'::text not null
        check (environment = any (array['dev'::text, 'staging'::text, 'prod'::text])),

    is_active    boolean default true not null,
    expires_at   timestamp with time zone,
    last_used_at timestamp with time zone,

    created_by   integer references public.users,
    created_at   timestamp with time zone default now() not null,
    updated_at   timestamp with time zone,

    unique (tenant_id, nano_id)
);

alter table public.tenant_publishable_keys owner to app;

create index if not exists idx_tenant_publishable_keys_tenant_active
    on public.tenant_publishable_keys (tenant_id, is_active);

create index if not exists idx_tenant_publishable_keys_key
    on public.tenant_publishable_keys (publishable_key);

-- Tenant auth provider configuration (issuer/audience/JWKS/claims mapping)
create table if not exists public.tenant_auth_providers
(
    id                 serial primary key,
    nano_id            text not null unique,
    tenant_id          integer not null references public.tenants on delete cascade,

    name               text not null,

    provider_type      text default 'oidc'::text not null
        check (provider_type = any (array['oidc'::text, 'jwt_static'::text])),

    issuer_url         text not null,
    jwks_url           text,
    audience           text,

    authorized_algs    text[] default '{RS256}'::text[] not null,

    -- claim mapping
    subject_claim      text default 'sub'::text not null,
    email_claim        text default 'email'::text not null,
    name_claim         text default 'name'::text not null,

    -- optional extra hardening: require org/tenant claim match
    tenant_claim       text,
    tenant_claim_value text,

    is_active          boolean default true not null,

    created_by         integer references public.users,
    created_at         timestamp with time zone default now() not null,
    updated_at         timestamp with time zone,

    unique (tenant_id, name)
);

alter table public.tenant_auth_providers owner to app;

create index if not exists idx_tenant_auth_providers_tenant_active
    on public.tenant_auth_providers (tenant_id, is_active);

create index if not exists idx_tenant_auth_providers_issuer
    on public.tenant_auth_providers (issuer_url);

create table public.tool_definitions
(
    id                  serial
        primary key,
    nano_id             text                                               not null,
    tenant_id           integer                                            not null
        references public.tenants
            on delete cascade,
    name                text                                               not null,
    display_name        text                                               not null,
    running_label       text,
    description         text                                               not null,
    categories          text[]                   default '{}'::text[]           ,
    input_schema        jsonb                                              not null,
    output_schema       jsonb,
    effect              text                     default 'read'::text      not null
        constraint tool_definitions_effect_check
            check (effect = ANY (ARRAY ['read'::text, 'write'::text, 'destructive'::text])),
    confirmation_policy text                     default 'high_risk'::text not null
        constraint tool_definitions_confirmation_policy_check
            check (confirmation_policy = ANY (ARRAY ['never'::text, 'high_risk'::text, 'always'::text])),
    is_active           boolean                  default true              not null,
    is_deleted          boolean                  default false             not null,
    github_ref          text,
    version             integer                  default 1                 not null,
    created_by          integer
        references public.users,
    created_at          timestamp with time zone default now()             not null,
    updated_at          timestamp with time zone,
    unique (tenant_id, nano_id),
    unique (tenant_id, name)
);

alter table public.tool_definitions
    owner to app;

create index idx_tool_defs_tenant_active
    on public.tool_definitions (tenant_id, is_active)
    where (is_deleted = false);

create table public.integration_connections
(
    id                 serial
        primary key,
    nano_id            text                                                        not null,
    tenant_id          integer                                                     not null
        references public.tenants
            on delete cascade,
    name               text                                                        not null,
    connection_type    text                     default 'http'::text               not null
        constraint integration_connections_connection_type_check
            check (connection_type = ANY (ARRAY ['http'::text, 'mcp'::text, 'sql'::text])),
    config             jsonb                    default '{}'::jsonb                not null,
    base_url           text,
    auth_mode          text                     default 'passthrough_bearer'::text not null
        constraint integration_connections_auth_mode_check
            check (auth_mode = ANY (ARRAY ['passthrough_bearer'::text, 'none'::text, 'static_api_key'::text])),
    api_key            text,
    api_key_param_name text,
    auth_header_name   text                     default 'Authorization'::text      not null,
    auth_prefix        text                     default 'Bearer'::text             not null,
    default_headers    jsonb                    default '{}'::jsonb                not null,
    default_timeout_ms integer                  default 30000                      not null,
    is_active          boolean                  default true                       not null,
    created_by         integer
        references public.users,
    created_at         timestamp with time zone default now()                      not null,
    updated_at         timestamp with time zone,
    unique (tenant_id, nano_id),
    unique (tenant_id, name)
);

alter table public.integration_connections
    owner to app;

create index idx_integration_connections_tenant_active
    on public.integration_connections (tenant_id, is_active);

create table public.tool_bindings
(
    id                        serial
        primary key,
    nano_id                   text                                   not null,
    tenant_id                 integer                                not null
        references public.tenants
            on delete cascade,
    tool_definition_id        integer                                not null
        references public.tool_definitions
            on delete cascade,
    integration_connection_id integer                                not null
        references public.integration_connections
            on delete restrict,
    http_method               text
        constraint tool_bindings_http_method_check
            check (http_method = ANY (ARRAY ['GET'::text, 'POST'::text, 'PUT'::text, 'PATCH'::text, 'DELETE'::text])),
    path_template             text,
    mcp_tool_name             text,
    sql_query                 text,
    timeout_ms                integer,
    is_active                 boolean                  default true  not null,
    version                   integer                  default 1     not null,
    created_by                integer
        references public.users,
    created_at                timestamp with time zone default now() not null,
    updated_at                timestamp with time zone,
    unique (tenant_id, nano_id)
);

alter table public.tool_bindings
    owner to app;

create unique index uq_one_active_binding_per_tool
    on public.tool_bindings (tool_definition_id)
    where (is_active = true);

create index idx_tool_bindings_tool
    on public.tool_bindings (tool_definition_id, is_active);

create index idx_tool_bindings_integration
    on public.tool_bindings (integration_connection_id, is_active);

create table public.agents
(
    id            serial
        primary key,
    nano_id       text                                   not null,
    tenant_id     integer                                not null
        references public.tenants
            on delete cascade,
    name          text                                   not null,
    description   text,
    system_prompt text                                   not null,
    model         text,
    model_provider text,
    seed          integer,
    is_active     boolean                  default true  not null,
    version       integer                  default 1     not null,
    github_ref    text,
    created_by    integer
        references public.users,
    created_at    timestamp with time zone default now() not null,
    updated_at    timestamp with time zone,
    unique (tenant_id, nano_id),
    unique (tenant_id, name)
);

alter table public.agents
    owner to app;

create index idx_agents_tenant_active
    on public.agents (tenant_id, is_active);

create table public.skills
(
    id                    serial
        primary key,
    nano_id               text                                                   not null,
    tenant_id             integer                                                not null
        references public.tenants
            on delete cascade,
    name                  text                                                   not null,
    description           text,
    content               text                                                   not null,
    content_type          text                     default 'text/markdown'::text not null,
    enforce_allowed_tools boolean                  default false                 not null,
    is_active             boolean                  default true                  not null,
    version               integer                  default 1                     not null,
    github_ref            text,
    created_by            integer
        references public.users,
    created_at            timestamp with time zone default now()                 not null,
    updated_at            timestamp with time zone,
    unique (tenant_id, nano_id),
    unique (tenant_id, name)
);

alter table public.skills
    owner to app;

create index idx_skills_tenant_active
    on public.skills (tenant_id, is_active);

create table if not exists public.end_users
(
    id         serial primary key,
    nano_id    text not null unique,
    tenant_id  integer not null references public.tenants on delete cascade,

    -- optional conveniences (not authoritative)
    email      text,
    full_name  text,
    is_active  boolean default true not null,

    created_at timestamp with time zone default now() not null,
    updated_at timestamp with time zone,

    unique (tenant_id, nano_id)
);

alter table public.end_users owner to app;

create index if not exists idx_end_users_tenant_active
    on public.end_users (tenant_id, is_active);

-- Optional: unique email per tenant when present
create unique index if not exists uq_end_users_tenant_email
    on public.end_users (tenant_id, email)
    where (email is not null);

create table if not exists public.end_user_identities
(
    id               serial primary key,
    nano_id          text not null unique,

    tenant_id        integer not null references public.tenants on delete cascade,
    end_user_id      integer not null references public.end_users on delete cascade,

    auth_provider_id integer references public.tenant_auth_providers on delete set null,

    issuer_url       text not null,
    subject          text not null,  -- JWT sub (or mapped subject_claim)
    email            text,
    display_name     text,
    raw_claims       jsonb default '{}'::jsonb not null,

    is_active        boolean default true not null,
    last_seen_at     timestamp with time zone,

    created_at       timestamp with time zone default now() not null,
    updated_at       timestamp with time zone,

    unique (tenant_id, issuer_url, subject)
);

alter table public.end_user_identities owner to app;

create index if not exists idx_end_user_identities_end_user_active
    on public.end_user_identities (end_user_id, is_active);

create index if not exists idx_end_user_identities_tenant_active
    on public.end_user_identities (tenant_id, is_active);

-- If you have any dependent objects/views, drop them first or add CASCADE here.
drop table if exists public.tool_runs;

create table public.tool_runs
(
    id                        serial primary key,
    nano_id                   text                                   not null,
    tenant_id                 integer                                not null
        references public.tenants
            on delete cascade,

    -- Who initiated the run (optional, depending on entrypoint)
    admin_user_id             integer
        references public.users
            on delete set null,

    -- External end-user (from customer app / BYO IdP)
    end_user_id               integer
        references public.end_users
            on delete set null,

    -- Which publishable key was used (helps auditing + rate limit analysis)
    tenant_publishable_key_id integer
        references public.tenant_publishable_keys
            on delete set null,

    -- Which auth provider validated the JWT
    auth_provider_id          integer
        references public.tenant_auth_providers
            on delete set null,

    -- Thread/session correlation (you can later FK this if you add a sessions table)
    session_id                integer,
    agent_id                  integer,

    tool_definition_id        integer                                not null
        references public.tool_definitions
            on delete restrict,

    tool_binding_id           integer
        references public.tool_bindings
            on delete set null,

    tool_name                 text                                   not null,

    tool_definition_version   integer                                not null,
    tool_binding_version      integer,

    status                    text                                   not null
        constraint tool_runs_status_check
            check (status = ANY (ARRAY ['started'::text, 'succeeded'::text, 'failed'::text, 'blocked'::text])),

    started_at                timestamp with time zone default now() not null,
    finished_at               timestamp with time zone,
    latency_ms                integer,

    request_payload           jsonb,
    response_payload          jsonb,

    error_code                text,
    error_message             text,

    trace_id                  text,
    correlation_id            text,

    unique (tenant_id, nano_id)
);

alter table public.tool_runs
    owner to app;

-- Indexes similar to what you had, plus new ones
create index idx_tool_runs_tenant_time
    on public.tool_runs (tenant_id asc, started_at desc);

create index idx_tool_runs_tool_time
    on public.tool_runs (tenant_id asc, tool_definition_id asc, started_at desc);

create index idx_tool_runs_end_user_time
    on public.tool_runs (tenant_id asc, end_user_id asc, started_at desc);

create index idx_tool_runs_admin_user_time
    on public.tool_runs (tenant_id asc, admin_user_id asc, started_at desc);

create index idx_tool_runs_key_time
    on public.tool_runs (tenant_id asc, tenant_publishable_key_id asc, started_at desc);

create index idx_tool_runs_auth_provider_time
    on public.tool_runs (tenant_id asc, auth_provider_id asc, started_at desc);

create table if not exists public.agent_sessions_metadata
(
    session_id      text        primary key,
    agent_id        integer     not null references public.agents on delete cascade,
    end_user_id     integer     not null references public.end_users on delete cascade,
    model           text,
    model_provider  text,
    created_at      timestamp with time zone default now() not null
);

alter table public.agent_sessions_metadata owner to app;

create index idx_agent_sessions_metadata_agent
    on public.agent_sessions_metadata (agent_id);

create index idx_agent_sessions_metadata_end_user
    on public.agent_sessions_metadata (end_user_id);
