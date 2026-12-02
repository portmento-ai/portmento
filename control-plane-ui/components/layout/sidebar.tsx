"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Users,
  Plug,
  Wrench,
  Link2,
  Activity,
  Bot,
  Sparkles,
  TestTube,
  ShieldAlert,
  Key,
  ShieldCheck,
  UserCircle,
  MessageSquare,
  FlaskConical,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { name: string; href: string; icon: React.ElementType };

const navSections: { label: string; items: NavItem[] }[] = [
  {
    label: "Agent",
    items: [
      { name: "Agents", href: "/agents", icon: Bot },
      { name: "Tools", href: "/tools", icon: Wrench },
      { name: "Skills", href: "/skills", icon: Sparkles },
      { name: "Guardrails", href: "/guardrails", icon: ShieldAlert },
      { name: "Test Tool", href: "/test-tool", icon: TestTube },
    ],
  },
  {
    label: "Observability",
    items: [
      { name: "Tool Runs", href: "/runs", icon: Activity },
      { name: "Chat Sessions", href: "/chat-sessions", icon: MessageSquare },
    ],
  },
  {
    label: "Evals",
    items: [
      { name: "Eval Runs", href: "/evals", icon: FlaskConical },
      { name: "Scenarios", href: "/scenarios", icon: BookOpen },
    ],
  },
  {
    label: "Integrations",
    items: [
      { name: "Connections", href: "/connections", icon: Plug },
      { name: "Bindings", href: "/bindings", icon: Link2 },
    ],
  },
  {
    label: "Client",
    items: [
      { name: "Clients", href: "/client/publishable-keys", icon: Key },
      { name: "Auth Providers", href: "/client/providers", icon: ShieldCheck },
      { name: "End Users", href: "/client/end-users", icon: UserCircle },
    ],
  },
  {
    label: "Organisation",
    items: [
      { name: "Tenants", href: "/tenants", icon: Building2 },
      { name: "Users", href: "/users", icon: Users },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex w-56 flex-col bg-sidebar-background">
      <div className="flex h-18 items-center border-b border-sidebar-border px-4">
        <Link
          href="/tenants"
          className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg">
            <img
              src="/logos/3.jpg"
              alt="Portmento AI"
              className="h-full w-full object-cover"
            />
          </div>
          <span className="font-semibold text-sidebar-foreground text-xl">
            Portmento AI
          </span>
        </Link>
      </div>

      <nav
        aria-label="Main navigation"
        className="flex-1 px-2 py-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {navSections.map((section, sectionIndex) => (
          <div key={section.label} role="group" aria-labelledby={`nav-heading-${section.label}`}>
            <div className={cn("pb-2", sectionIndex > 0 && "pt-5")}>
              {sectionIndex > 0 && (
                <div className="border-t border-sidebar-border mb-3" />
              )}
              <p
                id={`nav-heading-${section.label}`}
                className="px-3 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/40"
              >
                {section.label}
              </p>
            </div>

            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium outline-none " +
                        "transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <div className="text-xs text-sidebar-foreground/50">
          Agent Platform v1.0
        </div>
      </div>
    </aside>
  );
}
