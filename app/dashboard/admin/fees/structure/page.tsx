import { listStructures } from "@/lib/fees-store";
import { listClasses } from "@/lib/mock-store";
import { StructurePageClient } from "./structure-client";

export default async function FeeStructurePage() {
  return (
    <StructurePageClient
      initialStructures={listStructures()}
      classes={listClasses().map((c) => ({ id: c.id, name: c.name, studentCount: c.studentCount }))}
    />
  );
}
