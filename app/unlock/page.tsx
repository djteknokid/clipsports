import { Suspense } from "react";
import UnlockClient from "./UnlockClient";

export default function UnlockPage() {
  return (
    <Suspense>
      <UnlockClient />
    </Suspense>
  );
}
