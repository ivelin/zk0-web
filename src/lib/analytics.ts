export function gaMeasurementId(
  value: string | undefined = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
): string {
  return (value || "").trim();
}

export function shouldLoadGa(
  value: string | undefined = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
): boolean {
  return gaMeasurementId(value).length > 0;
}
