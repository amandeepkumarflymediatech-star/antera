"use client";

import React from "react";
import { usePathname } from "next/navigation";
import type { BusinessSettings } from "@/lib/adminDynamicStore";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { FloatingActions } from "./FloatingActions";

export function SiteChrome({
  children,
  settings,
}: {
  children: React.ReactNode;
  settings?: BusinessSettings;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <SiteHeader settings={settings} />
      {children}
      <FloatingActions settings={settings} />
      <SiteFooter settings={settings} />
    </>
  );
}
