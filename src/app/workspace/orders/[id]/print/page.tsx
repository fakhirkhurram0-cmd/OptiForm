import { redirect } from "next/navigation";

// Lab-slip printing is temporarily disabled.
// The rest of the OptiForm workspace and order management remain unchanged.
export default function PrintLabSlipPage() {
  redirect("/workspace");
}
