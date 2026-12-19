function readMonth(period) {
  const { Start, End } = period.TimePeriod ?? {};
  if (!/^\d{4}-(0[1-9]|1[0-2])-01$/.test(Start)) throw Error("Expected a calendar month.");
  const next = new Date(Start + "T00:00:00Z");
  next.setUTCMonth(next.getUTCMonth() + 1);
  if (next.toISOString().slice(0, 10) !== End || !Array.isArray(period.Groups)) throw Error("Expected a complete monthly period with service groups.");
  const services = new Map();
  for (const group of period.Groups) {
    const service = group.Keys?.[0];
    const metric = group.Metrics?.UnblendedCost;
    if (group.Keys?.length !== 1 || typeof service !== "string" || !service.trim() || services.has(service)) throw Error("Expected unique service names.");
    if (metric?.Unit !== "USD" || typeof metric.Amount !== "string" || !/^-?\d{1,10}(\.\d{1,12})?$/.test(metric.Amount)) throw Error("Expected decimal USD UnblendedCost (up to 12 fractional places).");
    const [whole, fraction = ""] = metric.Amount.replace("-", "").split(".");
    const units = BigInt(whole + fraction.padEnd(12, "0"));
    services.set(service, metric.Amount.startsWith("-") ? -units : units);
  }
  return {start: Start, end: End, estimated: period.Estimated === true, services};
}

export function audit(report) {
  const group = report?.GroupDefinitions?.[0];
  if (report?.NextPageToken || report?.GroupDefinitions?.length !== 1 || group.Key !== "SERVICE" || group.Type !== "DIMENSION" || report.ResultsByTime?.length !== 2) throw Error("Use one complete SERVICE-grouped report containing two monthly periods.");
  const [first, last] = report.ResultsByTime.map(readMonth).sort((a,b) => a.start.localeCompare(b.start));
  if (first.end !== last.start) throw Error("The two months must be consecutive.");
  const names = new Set([...first.services.keys(), ...last.services.keys()]);
  const rows = Array.from(names, name => {
    const before = first.services.get(name) ?? 0n;
    const after = last.services.get(name) ?? 0n;
    return {name, before, after, change: after - before};
  }).sort((a,b) => a.change === b.change ? a.name.localeCompare(b.name) : a.change > b.change ? -1 : 1);
  return {months: [first.start,last.start], estimated: first.estimated || last.estimated, rows, change: rows.reduce((sum,row) => sum + row.change, 0n)};
}

export function dollars(amount) {
  const cents = ((amount < 0n ? -amount : amount) + 5000000000n) / 10000000000n;
  return (amount < 0n && cents ? "-" : "") + "$" + cents / 100n + "." + String(cents % 100n).padStart(2,"0");
}