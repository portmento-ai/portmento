import { Suspense } from "react";
import TestToolPage from "./test-tool-client";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense>
      <TestToolPage />
    </Suspense>
  );
}
