# Agent Platform Admin Console

## Project Overview
Admin UI for an Agent Platform. Manages Tenants, Users, Integration Connections, Tool Definitions, Tool Bindings, Tool Runs, Agents, and Skills.

## Tech Stack
- **Next.js 16.1.6** (App Router, Server Components, Server Actions)
  - **React 19.2.3**
  - **TypeScript 5**
  - **Tailwind CSS v4** — uses `@import "tailwindcss"` and `@theme inline` block (NOT v3 config)
  - **Prisma** with PostgreSQL
  - **shadcn/ui** components in `components/ui/`
  - **TanStack Table v8** for data tables
  - **Sonner** for toasts
  - **date-fns** for date formatting
  - **lucide-react** for icons

## Key Commands
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npx prisma generate  # Regenerate Prisma client after schema changes
npx prisma migrate dev --name <name>  # Create and apply migration
npx prisma db seed   # Seed with prisma/seed.ts (uses tsx)
npx prisma studio    # Open DB browser
```

## Project Structure
```
app/
├── (admin)/
│   ├── layout.tsx              # Sidebar + Toaster wrapper, main = pl-[220px]
│   ├── tenants/                # CRUD: dialog create, [id] detail
│   ├── users/                  # CRUD: dialog create, [id] detail
│   ├── connections/            # CRUD: sheet create, [id] detail
│   ├── tools/                  # CRUD: sheet create, [id] tabbed (Overview/Bindings/Runs)
│   ├── bindings/               # CRUD: sheet create, [id] detail
│   ├── runs/                   # Read-only list + row-click drawer (NO [id] page)
│   ├── agents/                 # CRUD: sheet create, [id] tabbed (Overview/Skills)
│   ├── skills/                 # CRUD: sheet create, [id] detail
│   └── test-tool/              # Two-column sandbox (60/40 split)
├── layout.tsx
├── page.tsx                    # Redirects to /tenants
└── globals.css

components/
├── ui/                         # shadcn/ui components (DO NOT edit manually)
├── layout/
│   ├── sidebar.tsx             # Fixed dark sidebar, 220px wide
│   └── page-header.tsx         # PageHeader + PageContainer exports
├── shared/
│   ├── status-badge.tsx        # StatusBadge, RoleBadge, ConnectionTypeBadge, EffectBadge
│   ├── empty-state.tsx         # Empty state with icon + CTA
│   ├── definition-list.tsx     # DL/DT/DD pattern for detail pages
│   └── json-viewer.tsx         # Formatted JSON with copy button
└── data-table/
    ├── data-table.tsx          # Reusable DataTable (TanStack Table)
    └── column-header.tsx       # Sortable column header

lib/
├── db.ts                       # Prisma singleton (exported as `db`)
├── auth.ts                     # Auth stub: getCurrentTenantId(), getCurrentUserId(), getCurrentUser()
├── utils.ts                    # cn(), formatDate(), formatDateTime(), formatRelativeDate(), truncate(), slugify(), generateExternalId()
├── actions/                    # Server Actions (all "use server")
│   ├── tenants.ts, users.ts, connections.ts, tools.ts
│   ├── bindings.ts, runs.ts, agents.ts, skills.ts, test-tool.ts
└── validators/                 # Zod schemas
    ├── tenant.ts, user.ts, connection.ts, tool.ts
    ├── binding.ts, agent.ts, skill.ts

types/
└── actions.ts                  # ActionResult<T> and ActionResultWithValidation<T>

prisma/
├── schema.prisma               # Full schema (see below)
└── seed.ts                     # Run via: npm run prisma db seed
```

## Architecture Patterns

### IDs
- Always use uuids for external use (e.g. URLS) not int PKs from db. 

### Server Actions
All data mutations use Next.js Server Actions in `lib/actions/`. They:
- Are marked `"use server"` at top of file
- Return `ActionResult<T>` type: `{ success: true; data: T } | { success: false; error: string }`
- Call `revalidatePath()` after mutations
- Use `db` from `lib/db.ts`
- Validate input with Zod schemas from `lib/validators/`

### Page Pattern (List Pages)
```tsx
// app/(admin)/[entity]/page.tsx — Server Component
export default async function EntityPage() {
  const items = await getEntities();
  return (
    <PageContainer>
      <PageHeader title="..." description="..." actions={<CreateEntityDialog/Sheet />} />
      {items.length === 0 ? <EmptyState ... /> : <DataTable columns={columns} data={items} />}
    </PageContainer>
  );
}
```

### Page Pattern (Detail Pages)
- Left: Card with definition list of all fields
- Right: Related stats / linked entities
- Tabbed detail pages (tools, agents) use shadcn Tabs

### Form Pattern
- Simple creates → `Dialog` component
- Complex creates with many fields → `Sheet` component (wider)
- Forms use controlled state with `useState`, call Server Action on submit
- Show toast via `sonner` on success/error: `toast.success("...")` / `toast.error("...")`

### DataTable
```tsx
<DataTable
  columns={columns}         // ColumnDef<T>[] from _components/columns.tsx
  data={items}
  searchKey="name"          // optional client-side filter
  searchPlaceholder="..."
  onRowClick={(row) => ...} // optional, adds cursor-pointer
/>
```

## Database Models (Prisma)
All models use snake_case column names with camelCase TS aliases (`@map`).

| Model | Table | Key Fields |
|-------|-------|-----------|
| Tenant | tenants | externalId (unique), slug (unique), isActive |
| User | users | externalId, tenantId, email, role (owner/admin/member) |
| ToolDefinition | tool_definitions | name (unique/tenant), effect (read/write), inputSchema (Json) |
| IntegrationConnection | integration_connections | connectionType (http/mcp/sql), baseUrl, authMode |
| ToolBinding | tool_bindings | toolDefinitionId, integrationConnectionId, httpMethod/pathTemplate/mcpToolName/sqlQuery |
| ToolRun | tool_runs | status (started/succeeded/failed/blocked), latencyMs, requestPayload/responsePayload |
| Agent | agents | name (unique/tenant), systemPrompt, githubRef |
| Skill | skills | name (unique/tenant), content, contentType, enforceAllowedTools |

Auth stub returns `tenantId: 1`, `userId: 1` — all queries are scoped to the current tenant.

## Design Language
- **Sidebar**: Dark (`bg-sidebar-background`), 220px fixed, white content area
- **Status badge colors**: green=active/succeeded, red=inactive/failed, yellow=blocked, gray=started/draft
- **Role badge colors**: owner=purple, admin=blue, member=gray
- **Connection type badge colors**: http=blue, mcp=purple, sql=orange
- **Effect badge colors**: read=gray, write=amber
- **Latency color coding**: <500ms=gray, 500ms-2s=amber, >2s=red
- Use `StatusBadge`, `RoleBadge`, `ConnectionTypeBadge`, `EffectBadge` from `components/shared/status-badge.tsx`

## Tailwind CSS v4 Notes
- Config is in `globals.css` via `@theme inline` block — **no tailwind.config.js**
- CSS variables defined in `:root` under `@layer base`
- Custom colors accessible as `bg-sidebar-background`, `text-muted-foreground`, etc.
- Sidebar CSS vars: `--sidebar-background`, `--sidebar-foreground`, `--sidebar-accent`, etc.

## shadcn/ui Notes
- Components live in `components/ui/` — do not manually edit
- Badge component has custom variants: `success`, `error`, `warning`, `info`, `purple`, `orange`
- Toaster is `<Toaster />` from `components/ui/sonner` (already in admin layout)
- Import pattern: `import { Button } from "@/components/ui/button"`

## Environment Variables
```env
DATABASE_URL="postgresql://..."  # Required for Prisma
```

## Path Aliases
`@/` maps to project root (configured in tsconfig.json).
