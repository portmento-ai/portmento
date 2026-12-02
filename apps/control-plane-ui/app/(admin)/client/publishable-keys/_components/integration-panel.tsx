"use client";

import { Check, Copy, PlugZap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCopy } from "@/lib/hooks/use-copy";

const INSTALL_SNIPPET = `import { PortmentoProvider, PortmentoChat } from "@portmento/agent-ui";

export default function App() {
  return (
    <PortmentoProvider
      publishableKey="pk_live_your_key"
      getToken={async () => {
        // Return your user's auth token (e.g. from Auth0, AD, Cognito etc.)
        return await getAuthToken();
      }}
    >
      <PortmentoChat />
    </PortmentoProvider>
  );
}`;

function CopyButton({ text, label }: { text: string; label: string }) {
  const { copied, copy } = useCopy();

  return (
    <Button variant="outline" size="sm" onClick={() => copy(text)}>
      {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
      {copied ? "Copied" : label}
    </Button>
  );
}

export function IntegrationPanel() {
  return (
    <div className="space-y-4 pt-5" >


      <Card className="overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="text-base">React embed</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Copy this starter snippet into your frontend and replace the placeholder publishable key with one from the table.
              </p>
            </div>
            <CopyButton text={INSTALL_SNIPPET} label="Copy code" />
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="max-h-[360px] rounded-lg border bg-muted/30">
            <pre className="p-4 text-sm leading-6">
              <code>{INSTALL_SNIPPET}</code>
            </pre>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <PlugZap className="h-4 w-4" />
            Direct connection
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Running agent available at.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-lg border bg-muted/30 px-4 py-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  WebSocket URL
                </div>
                <code className="mt-1 block overflow-x-auto text-sm">
                  https://engine.portmento.ai/agents/ztimg0qEMdpKduJBz4nTW
                </code>
              </div>
              <CopyButton text="https://engine.portmento.ai" label="Copy URL" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
