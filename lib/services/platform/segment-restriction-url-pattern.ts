function normalizeSegment(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function buildSegmentRestrictionUrlPattern(input: {
  masterModule: string;
  mainModule: string;
  subModule: string;
  actionLevel: string | null;
}) {
  const formattedMaster = normalizeSegment(input.masterModule);
  const formattedMain = normalizeSegment(input.mainModule);
  const formattedSub = normalizeSegment(input.subModule);
  const formattedAction = normalizeSegment(input.actionLevel ?? "");

  return `/workspace/*/organizations/*/${formattedMaster}/${formattedMain}/${formattedSub}/${formattedAction}`;
}
