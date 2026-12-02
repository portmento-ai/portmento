import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getAuthProvider } from "@/lib/actions/auth-providers";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DefinitionList } from "@/components/shared/definition-list";
import { formatDateTime } from "@/lib/utils";
import { TestTokenPanel } from "../_components/test-token-panel";

interface ProviderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProviderDetailPage({ params }: ProviderDetailPageProps) {
  const { id } = await params;

  const provider = await getAuthProvider(id);

  if (!provider) {
    notFound();
  }

  const definitionItems: { term: string; description: ReactNode }[] = [
    { term: "ID", description: provider.id.toString() },
    { term: "Name", description: provider.name },
    {
      term: "Type",
      description: (
        <Badge variant={provider.provider_type === "oidc" ? "info" : "purple"}>
          {provider.provider_type === "oidc" ? "OIDC" : "JWT Static"}
        </Badge>
      ),
    },
    {
      term: "Status",
      description: (
        <Badge variant={provider.is_active ? "success" : "error"}>
          {provider.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      term: "Issuer URL",
      description: (
        <code className="code-token break-all">
          {provider.issuer_url}
        </code>
      ),
    },
    {
      term: "JWKS URL",
      description: provider.jwks_url ? (
        <code className="code-token break-all">
          {provider.jwks_url}
        </code>
      ) : "—",
    },
    { term: "Audience", description: provider.audience ?? "—" },
    {
      term: "Authorized Algs",
      description: (
        <div className="flex gap-1 flex-wrap">
          {provider.authorized_algs.map((alg) => (
            <Badge key={alg} variant="outline" className="font-mono text-xs">
              {alg}
            </Badge>
          ))}
        </div>
      ),
    },
    { term: "Subject Claim", description: provider.subject_claim },
    { term: "Email Claim", description: provider.email_claim },
    { term: "Name Claim", description: provider.name_claim },
    { term: "Tenant Claim", description: provider.tenant_claim ?? "—" },
    { term: "Tenant Claim Value", description: provider.tenant_claim_value ?? "—" },
    { term: "Created", description: formatDateTime(provider.created_at) },
  ];

  return (
    <PageContainer>
      <PageHeader
        title={provider.name}
        breadcrumbs={[
          { label: "Auth Providers", href: "/client/providers" },
          { label: provider.name },
        ]}
      />

      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <DefinitionList items={definitionItems} />
            </CardContent>
          </Card>
        </div>

        <div className="col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Test Token</CardTitle>
            </CardHeader>
            <CardContent>
              <TestTokenPanel
                issuerUrl={provider.issuer_url}
                audience={provider.audience}
                authorizedAlgs={provider.authorized_algs}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
