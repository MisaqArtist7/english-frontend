import type { ReactNode } from "react";
import { PanelShell } from "@/features/panels";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <PanelShell>{children}</PanelShell>;
}
