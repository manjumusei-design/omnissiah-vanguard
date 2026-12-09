let importJustLanded = false;

export function markImportJustLanded(): void {
  importJustLanded = true;
}

export function consumeImportSuppression(): boolean {
  if (!importJustLanded) return false;
  importJustLanded = false;
  return true;
}