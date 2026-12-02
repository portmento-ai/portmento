"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function RefreshButton() {
  const router = useRouter();
  const [spinning, setSpinning] = useState(false);

  const handleRefresh = () => {
    setSpinning(true);
    router.refresh();
    setTimeout(() => setSpinning(false), 600);
  };

  return (
    <Button variant="outline" onClick={handleRefresh}>
      <RefreshCw className={`mr-2 h-4 w-4 ${spinning ? "animate-spin" : ""}`} />
      Refresh
    </Button>
  );
}
