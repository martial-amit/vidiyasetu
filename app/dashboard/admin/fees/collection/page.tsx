import {
  pendingTotals,
  studentsWithBalance,
  thisMonthCollection,
  todaysCollection,
} from "@/lib/fees-store";
import { listClasses } from "@/lib/mock-store";
import { CollectionPageClient } from "./collection-client";

export default async function FeeCollectionPage() {
  const today = new Date().toISOString();
  const t = todaysCollection(today);
  const m = thisMonthCollection();
  const p = pendingTotals();
  const rows = studentsWithBalance();
  const classes = listClasses();
  return (
    <CollectionPageClient
      todayTotal={t.total}
      todayCount={t.count}
      monthTotal={m.total}
      monthCount={m.count}
      pendingTotal={p.total}
      defaulters={p.defaulters}
      classes={classes.map((c) => ({ id: c.id, name: c.name }))}
      initialStudents={rows}
    />
  );
}
