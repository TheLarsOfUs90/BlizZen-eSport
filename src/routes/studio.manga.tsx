import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/studio/manga")({ component: MangaLayout });

function MangaLayout() {
  return <Outlet />;
}
