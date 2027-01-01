export type AdminIconName =
  | "dashboard"
  | "products"
  | "services"
  | "projects"
  | "posts"
  | "categories"
  | "settings";

export default function AdminIcon({
  name,
  className = "h-5 w-5",
}: {
  name: AdminIconName;
  className?: string;
}) {
  const common = {
    className,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.7,
    viewBox: "0 0 24 24",
    "aria-hidden": true as const,
  };

  switch (name) {
    case "dashboard":
      return <svg {...common}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>;
    case "products":
      return <svg {...common}><path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9L12 3Z" /><path d="m3.8 7.7 8.2 4.5 8.2-4.5M12 12.2V21" /></svg>;
    case "services":
      return <svg {...common}><path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17a2.1 2.1 0 0 0 3 3l5.2-5.2a4 4 0 0 0 5.3-5.3l-2.4 2.4-3-3 2.4-2.4Z" /></svg>;
    case "projects":
      return <svg {...common}><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="m4.5 16 5-5 3.5 3.5 2.5-2.5 4 4M8 9h.01" /></svg>;
    case "posts":
      return <svg {...common}><path d="M6 3.5h8l4 4v13H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" /><path d="M14 3.5v5h5M8 13h8M8 16.5h8" /></svg>;
    case "categories":
      return <svg {...common}><path d="M4 5.5h16M4 12h16M4 18.5h16" /><circle cx="8" cy="5.5" r="1.5" fill="currentColor" stroke="none" /><circle cx="15" cy="12" r="1.5" fill="currentColor" stroke="none" /><circle cx="10" cy="18.5" r="1.5" fill="currentColor" stroke="none" /></svg>;
    case "settings":
      return <svg {...common}><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="M19.4 13.5a7.8 7.8 0 0 0 0-3l1.6-1.2-1.6-2.8-1.9.8a7.7 7.7 0 0 0-2.6-1.5L14.6 3h-3.2l-.3 2.8a7.7 7.7 0 0 0-2.6 1.5l-1.9-.8L5 9.3l1.6 1.2a7.8 7.8 0 0 0 0 3L5 14.7l1.6 2.8 1.9-.8a7.7 7.7 0 0 0 2.6 1.5l.3 2.8h3.2l.3-2.8a7.7 7.7 0 0 0 2.6-1.5l1.9.8 1.6-2.8-1.6-1.2Z" /></svg>;
  }
}
