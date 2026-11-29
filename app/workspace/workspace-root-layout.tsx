import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { getSessionUser } from "@/lib/auth/session-manager";

interface WorkspaceRootLayoutProps {
  children: ReactNode;
}

export default async function WorkspaceRootLayout({
  children,
}: WorkspaceRootLayoutProps) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/");
  }

  return <>{children}</>;
}