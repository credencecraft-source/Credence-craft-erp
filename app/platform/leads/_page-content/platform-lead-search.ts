function searchableText(value: unknown): string {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) return value.map(searchableText).join(" ");
  if (typeof value === "object" && value !== null) {
    return Object.values(value).map(searchableText).join(" ");
  }
  return "";
}

export function filterLeadRecordsBySearch<T>(records: T[], query: string): T[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return records;

  return records.filter((record) =>
    searchableText(record).toLocaleLowerCase().includes(normalizedQuery),
  );
}
