import { requireSection } from "@/lib/guard";
import { RegisterWorkerForm } from "@/components/forms";
import { PageHeader } from "@/components/ui";
import { DEPARTMENTS } from "@/lib/demo-data";
export const metadata = { title: "Register Worker" };
export default async function NewWorker() {
  await requireSection("worker-register");
  return (<><PageHeader title="Worker Registration" desc="A unique Worker ID (WR-######) is assigned automatically. National ID and biometrics are never used as identifiers." /><RegisterWorkerForm departments={[...DEPARTMENTS]} /></>);
}
