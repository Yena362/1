"use client";

import AppBar from "@/components/AppBar";
import NotFound from "@/components/NotFound";
import SheetEditor from "@/components/SheetEditor";
import { useDB, useHydrated } from "@/hooks/useDB";
import { getSheet } from "@/lib/storage";

export default function EditSheetPage({ params }: { params: { id: string } }) {
  const db = useDB();
  const hydrated = useHydrated();
  const sheet = getSheet(db, params.id);

  if (!hydrated) return <AppBar title="답지 수정" backHref={`/sheets/${params.id}`} />;
  if (!sheet) return <NotFound what="답지" />;

  return <SheetEditor key={sheet.id} initial={sheet} isNew={false} />;
}
