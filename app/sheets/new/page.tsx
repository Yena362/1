"use client";

import { useState } from "react";
import SheetEditor, { emptySheet } from "@/components/SheetEditor";

export default function NewSheetPage() {
  // 새로고침 전까지 같은 id 를 유지한다.
  const [initial] = useState(emptySheet);
  return <SheetEditor initial={initial} isNew />;
}
