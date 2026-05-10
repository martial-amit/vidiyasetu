import { notFound } from "next/navigation";
import {
  getLibraryStats,
  listActiveIssues,
  listBooks,
  listOverdueIssues,
} from "@/lib/library-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { LibraryClient } from "./library-client";

export const metadata = { title: "Library · Admin" };

export default async function LibraryAdminPage() {
  if (!isFeatureEnabled("library")) notFound();
  return (
    <LibraryClient
      books={listBooks()}
      activeIssues={listActiveIssues()}
      overdueIssues={listOverdueIssues()}
      stats={getLibraryStats()}
    />
  );
}
