"use client";

import { Printer } from "lucide-react";
import { btnSecondary } from "@/components/ui";

export function PrintButton() {
  return (
    <button type="button" className={btnSecondary} onClick={() => window.print()}>
      <Printer className="size-4" />
      Imprimir
    </button>
  );
}
