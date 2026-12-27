"use client";

import * as React from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function CopyLinkButton({ url }: { url: string }) {
  const [label, setLabel] = React.useState("Copy link");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setLabel("Copied");
    } catch {
      setLabel("Copy failed");
    }
    setTimeout(() => setLabel("Copy link"), 2000);
  };

  return (
    <Button type="button" variant="secondary" size="md" onClick={handleCopy}>
      <Copy className="mr-1.5 h-4 w-4" aria-hidden="true" />
      <span aria-live="polite">{label}</span>
    </Button>
  );
}
