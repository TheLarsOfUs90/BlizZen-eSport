import type { Copy } from "@/lib/copy";

export function studioNav(t: Copy) {
  return [
    { to: "/studio/manga" as const, label: t.nav.manga },
    { to: "/studio/waffenskins" as const, label: t.nav.skins },
  ];
}

export function studioNavActive(pathname: string) {
  return pathname === "/studio" || pathname.startsWith("/studio/");
}
