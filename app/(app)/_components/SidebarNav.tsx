"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type SidebarNavItem = {
  href: string;
  label: string;
  key: string;
  group?: "main" | "account";
};

function NavIcon({ itemKey }: { itemKey: string }) {
  switch (itemKey) {
    case "dashboard":
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
        </svg>
      );
    case "courses":
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75 3 11.25l9 4.5 9-4.5-9-4.5Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 11.25v6l9 4.5 9-4.5v-6" />
        </svg>
      );
    case "my-learning":
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75V20.25M20.25 12H3.75" />
        </svg>
      );
    case "assignments":
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6M7.5 6.75h9A2.25 2.25 0 0 1 18.75 9v10.5A2.25 2.25 0 0 1 16.5 21.75h-9A2.25 2.25 0 0 1 5.25 19.5V9A2.25 2.25 0 0 1 7.5 6.75Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 3.75h6v3H9z" />
        </svg>
      );
    case "resources":
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12m-12 4.5h12m-12 4.5h12M3.75 6.75h.01M3.75 11.25h.01M3.75 15.75h.01" />
        </svg>
      );
    case "study-groups":
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.09 9.09 0 0 0 3-6.72 9 9 0 1 0-18 0 9.09 9.09 0 0 0 3 6.72" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm9 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18.75a3.75 3.75 0 0 1 7.5 0" />
        </svg>
      );
    case "ai-assistant":
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75 13.35 8.4 18 9.75l-4.65 1.35L12 15.75l-1.35-4.65L6 9.75 10.65 8.4 12 3.75ZM18.75 14.25l.75 2.25 2.25.75-2.25.75-.75 2.25-.75-2.25-2.25-.75 2.25-.75.75-2.25ZM5.25 14.25 6 16.5l2.25.75L6 18l-.75 2.25L4.5 18l-2.25-.75 2.25-.75.75-2.25Z" />
        </svg>
      );
    case "messages":
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 12a8.25 8.25 0 0 1-8.25 8.25H7.5L2.25 21.75V13.5A8.25 8.25 0 1 1 21.75 12Z" />
        </svg>
      );
    case "notifications":
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082A4.5 4.5 0 0 1 9.143 17.082M18 8.25a6 6 0 1 0-12 0c0 7-3 6-3 6h18s-3 1-3-6Z" />
        </svg>
      );
    case "admin-users":
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 7.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6 20.25a6 6 0 0 1 12 0M19.5 9.75h2.25M20.625 8.625v2.25" />
        </svg>
      );
    case "profile":
    default:
      return (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 7.5a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0" />
        </svg>
      );
  }
}

export function SidebarNav({ items }: { items: SidebarNavItem[] }) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const groups: Array<{ label: string; items: SidebarNavItem[] }> = [
    { label: "MAIN", items: items.filter((item) => (item.group ?? "main") === "main") },
    { label: "ACCOUNT", items: items.filter((item) => item.group === "account") },
  ];

  return (
    <nav className="mt-8 space-y-6">
      {groups.map((group) =>
        group.items.length ? (
          <div key={group.label}>
            <p className="px-3 text-[11px] font-black uppercase tracking-[0.26em] text-slate-400">{group.label}</p>
            <div className="mt-3 space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                      active
                        ? "bg-cyan-50 text-cyan-800 ring-1 ring-cyan-100"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                    ].join(" ")}
                    aria-current={active ? "page" : undefined}
                  >
                    <span
                      className={[
                        "flex h-9 w-9 items-center justify-center rounded-lg",
                        active ? "bg-cyan-100 text-cyan-700" : "bg-slate-100 text-slate-500",
                      ].join(" ")}
                    >
                      <NavIcon itemKey={item.key} />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : null
      )}
    </nav>
  );
}
