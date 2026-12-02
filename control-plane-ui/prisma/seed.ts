import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create default tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: "default" },
    update: {},
    create: {
      nano_id: "defaulttenantnanoid000",
      name: "Default Tenant",
      slug: "default",
      isActive: true,
    },
  });

  console.log(`Created tenant: ${tenant.name}`);

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: {
      tenantId_email: {
        tenantId: tenant.id,
        email: "admin@example.com",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      nano_id: "adminusernanoid000000",
      email: "admin@example.com",
      fullName: "Admin User",
      role: "admin",
      isActive: true,
    },
  });

  console.log(`Created user: ${adminUser.email}`);

  // Create HTTP connection
  const httpConnection = await prisma.integrationConnection.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "Example API",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "httpconnnanoid000000",
      name: "Example API",
      connectionType: "http",
      baseUrl: "https://api.example.com",
      authMode: "passthrough_bearer",
      authHeaderName: "Authorization",
      authPrefix: "Bearer",
      defaultTimeoutMs: 5000,
      isActive: true,
    },
  });

  console.log(`Created connection: ${httpConnection.name}`);

  // Create MCP connection
  const mcpConnection = await prisma.integrationConnection.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "Local MCP Server",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "mcpconnnanoid0000000",
      name: "Local MCP Server",
      connectionType: "mcp",
      config: { server: "localhost:3001" },
      isActive: true,
    },
  });

  console.log(`Created connection: ${mcpConnection.name}`);

  // Create SQL connection
  const sqlConnection = await prisma.integrationConnection.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "Analytics Database",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "sqlconnnanoid0000000",
      name: "Analytics Database",
      connectionType: "sql",
      config: { database: "analytics", readonly: true },
      isActive: true,
    },
  });

  console.log(`Created connection: ${sqlConnection.name}`);

  // Create tool definitions
  const getUserTool = await prisma.toolDefinition.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "get_user_profile",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "getusernanoid0000000",
      name: "get_user_profile",
      displayName: "Get User Profile",
      description: "Retrieves the profile information for a user by their ID.",
      categories: ["user", "read"],
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          userId: {
            type: "string",
            description: "The unique identifier of the user",
          },
        },
        required: ["userId"],
      },
      outputSchema: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          email: { type: "string" },
          createdAt: { type: "string" },
        },
      },
      isActive: true,
    },
  });

  console.log(`Created tool: ${getUserTool.name}`);

  const updateSettingsTool = await prisma.toolDefinition.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "update_user_settings",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "updatesettingsnanoid0",
      name: "update_user_settings",
      displayName: "Update User Settings",
      description: "Updates the settings for a user. Requires user confirmation.",
      categories: ["user", "settings", "write"],
      effect: "write",
      confirmationPolicy: "Requires user confirmation before modifying settings",
      inputSchema: {
        type: "object",
        properties: {
          userId: {
            type: "string",
            description: "The unique identifier of the user",
          },
          settings: {
            type: "object",
            description: "The settings to update",
            properties: {
              notifications: { type: "boolean" },
              theme: { type: "string", enum: ["light", "dark", "system"] },
              language: { type: "string" },
            },
          },
        },
        required: ["userId", "settings"],
      },
      isActive: true,
    },
  });

  console.log(`Created tool: ${updateSettingsTool.name}`);

  const searchTool = await prisma.toolDefinition.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "search_documents",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "searchdocsnanoid0000",
      name: "search_documents",
      displayName: "Search Documents",
      description: "Searches documents in the knowledge base.",
      categories: ["search", "documents", "read"],
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The search query",
          },
          limit: {
            type: "integer",
            description: "Maximum number of results",
            default: 10,
          },
        },
        required: ["query"],
      },
      isActive: true,
    },
  });

  console.log(`Created tool: ${searchTool.name}`);

  const analyticsQueryTool = await prisma.toolDefinition.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "run_analytics_query",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "analyticsnanoid00000",
      name: "run_analytics_query",
      displayName: "Run Analytics Query",
      description: "Executes a read-only analytics query.",
      categories: ["analytics", "sql", "read"],
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          metric: {
            type: "string",
            description: "The metric to query",
            enum: ["users", "sessions", "conversions"],
          },
          timeRange: {
            type: "string",
            description: "The time range",
            enum: ["1d", "7d", "30d", "90d"],
          },
        },
        required: ["metric", "timeRange"],
      },
      isActive: true,
    },
  });

  console.log(`Created tool: ${analyticsQueryTool.name}`);

  // Create bindings (use nano_id for upsert)
  const getUserBinding = await prisma.toolBinding.upsert({
    where: {
      tenantId_nano_id: {
        tenantId: tenant.id,
        nano_id: "getuserbinding00000",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "getuserbinding00000",
      toolDefinitionId: getUserTool.id,
      integrationConnectionId: httpConnection.id,
      httpMethod: "GET",
      pathTemplate: "/users/{userId}",
      isActive: true,
    },
  });

  console.log(`Created binding for: ${getUserTool.name}`);

  const updateSettingsBinding = await prisma.toolBinding.upsert({
    where: {
      tenantId_nano_id: {
        tenantId: tenant.id,
        nano_id: "updatesettingsbind00",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "updatesettingsbind00",
      toolDefinitionId: updateSettingsTool.id,
      integrationConnectionId: httpConnection.id,
      httpMethod: "PATCH",
      pathTemplate: "/users/{userId}/settings",
      isActive: true,
    },
  });

  console.log(`Created binding for: ${updateSettingsTool.name}`);

  const analyticsBinding = await prisma.toolBinding.upsert({
    where: {
      tenantId_nano_id: {
        tenantId: tenant.id,
        nano_id: "analyticsbinding000",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "analyticsbinding000",
      toolDefinitionId: analyticsQueryTool.id,
      integrationConnectionId: sqlConnection.id,
      sqlQuery:
        "SELECT * FROM :metric WHERE timestamp >= :startDate AND timestamp <= :endDate GROUP BY :groupBy",
      isActive: true,
    },
  });

  console.log(`Created binding for: ${analyticsQueryTool.name}`);

  // Create sample runs
  const statuses = ["started", "succeeded", "failed", "blocked"];
  for (let i = 0; i < 10; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const latency = Math.floor(Math.random() * 2000) + 100;
    const tool = [getUserTool, updateSettingsTool, searchTool, analyticsQueryTool][
      Math.floor(Math.random() * 4)
    ];

    await prisma.toolRun.create({
      data: {
        tenantId: tenant.id,
        nano_id: `run${Date.now()}${i}`.slice(0, 21),
        admin_user_id: adminUser.id,
        toolDefinitionId: tool.id,
        toolName: tool.name,
        toolDefinitionVersion: tool.version,
        status,
        startedAt: new Date(Date.now() - Math.random() * 86400000 * 7),
        finishedAt: status !== "started" ? new Date() : null,
        latencyMs: status !== "started" ? latency : null,
        requestPayload: { userId: `user_${i}`, test: true },
        responsePayload:
          status === "succeeded"
            ? { success: true, data: { id: `user_${i}` } }
            : Prisma.JsonNull,
        errorCode: status === "failed" ? "EXECUTION_ERROR" : null,
        errorMessage:
          status === "failed" ? "Sample error for demonstration" : null,
        traceId: `trace_${Math.random().toString(36).substring(2, 10)}`,
        correlationId: `corr_${Math.random().toString(36).substring(2, 10)}`,
      },
    });
  }

  console.log("Created sample tool runs");

  // Create agents
  const supportAgent = await prisma.agent.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "Customer Support",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "supportagentnanoid0",
      name: "Customer Support",
      description:
        "A helpful agent that assists customers with their inquiries and issues.",
      systemPrompt: `You are a friendly and helpful customer support agent.

## Guidelines
- Be polite, patient, and empathetic
- Always verify the customer's identity before sharing sensitive information
- Use available tools to look up customer information
- Escalate complex issues to human support when needed

## Available Tools
- get_user_profile: Look up customer information
- update_user_settings: Help customers update their preferences

## Response Format
- Keep responses concise but thorough
- Provide step-by-step instructions when applicable
- Always confirm when an action has been completed`,
      isActive: true,
    },
  });

  console.log(`Created agent: ${supportAgent.name}`);

  const researchAgent = await prisma.agent.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "Research Assistant",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "researchagentnanoid",
      name: "Research Assistant",
      description:
        "An analytical agent that helps with data research and document discovery.",
      systemPrompt: `You are a research assistant specializing in data analysis and information retrieval.

## Guidelines
- Provide accurate and well-sourced information
- Use search tools to find relevant documents
- Summarize findings clearly
- Cite sources when available

## Available Tools
- search_documents: Find relevant documents
- run_analytics_query: Query analytics data

## Response Format
- Structure responses with clear sections
- Include relevant data points
- Suggest follow-up queries when appropriate`,
      isActive: true,
    },
  });

  console.log(`Created agent: ${researchAgent.name}`);

  // Create skills
  const codeReviewSkill = await prisma.skill.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "code-review",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "codereviewnanoid000",
      name: "code-review",
      description: "Guidelines for performing thorough code reviews",
      content: `# Code Review Guidelines

## Purpose
Ensure code quality, maintainability, and consistency across the codebase.

## Checklist

### Functionality
- [ ] Code accomplishes the stated requirements
- [ ] Edge cases are handled appropriately
- [ ] Error handling is comprehensive

### Code Quality
- [ ] Code follows established style guidelines
- [ ] Functions are single-purpose and well-named
- [ ] No unnecessary complexity or over-engineering

### Testing
- [ ] Unit tests cover critical paths
- [ ] Tests are readable and maintainable
- [ ] Edge cases have test coverage

### Security
- [ ] Input validation is present
- [ ] No sensitive data exposure
- [ ] Authentication/authorization checks in place

## Feedback Format
Provide constructive feedback with:
1. The issue identified
2. Why it's a concern
3. Suggested improvement`,
      contentType: "text/markdown",
      enforceAllowedTools: false,
      isActive: true,
    },
  });

  console.log(`Created skill: ${codeReviewSkill.name}`);

  const writingAssistSkill = await prisma.skill.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "writing-assistant",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "writingassistnanoid0",
      name: "writing-assistant",
      description: "Guidelines for assisting with professional writing",
      content: `# Writing Assistant Guidelines

## Core Principles
- Clarity over complexity
- Active voice preferred
- Concise but complete

## Document Types

### Email
- Clear subject line
- Brief greeting
- Main point in first paragraph
- Call to action if needed

### Documentation
- Start with overview
- Use headings and lists
- Include examples
- Keep sections focused

## Tone Guidelines
- Professional but approachable
- Adjust formality to context
- Avoid jargon unless appropriate`,
      contentType: "text/markdown",
      enforceAllowedTools: false,
      isActive: true,
    },
  });

  console.log(`Created skill: ${writingAssistSkill.name}`);

  const dataAnalysisSkill = await prisma.skill.upsert({
    where: {
      tenantId_name: {
        tenantId: tenant.id,
        name: "data-analysis",
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      createdById: adminUser.id,
      nano_id: "dataanalysisnanoid0",
      name: "data-analysis",
      description: "Guidelines for analyzing data and presenting insights",
      content: `# Data Analysis Guidelines

## Allowed Tools
- run_analytics_query
- search_documents

## Analysis Framework

### 1. Understand the Question
- What metric is being asked about?
- What time frame is relevant?
- What comparisons are needed?

### 2. Gather Data
- Use appropriate query tool
- Validate data quality
- Note any limitations

### 3. Analyze
- Look for patterns and trends
- Calculate relevant statistics
- Compare to benchmarks

### 4. Present Findings
- Lead with key insight
- Support with data
- Include context
- Suggest next steps`,
      contentType: "text/markdown",
      enforceAllowedTools: true,
      isActive: true,
    },
  });

  console.log(`Created skill: ${dataAnalysisSkill.name}`);

  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
