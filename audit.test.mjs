import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {audit,dollars} from "./audit.mjs";
const sample = () => JSON.parse(readFileSync(new URL("./sample.json",import.meta.url)));
test("ranks increases, new services and decreases", () => {
  const r = audit(sample());
  assert.deepEqual(r.rows.map(x=>[x.name,dollars(x.change)]),[["Amazon EC2","$40.00"],["AWS Lambda","$8.00"],["Amazon S3","-$4.50"]]);
  assert.equal(dollars(r.change),"$43.50");
});
test("handles reversed months, credits, estimates and removed services", () => {
  const s = sample(); s.ResultsByTime.reverse(); s.ResultsByTime[0].Groups = [];
  s.ResultsByTime[1].Groups[0].Metrics.UnblendedCost.Amount = "-0.005";
  s.ResultsByTime[0].Estimated = true;
  const r = audit(s); assert.equal(r.estimated,true); assert.equal(dollars(r.rows[0].change),"$0.01");
});
test("rejects partial reports, different currencies, gaps and duplicate groups", () => {
  for (const edit of [s=>s.NextPageToken="more",s=>s.ResultsByTime[0].Groups[0].Metrics.UnblendedCost.Unit="EUR",s=>s.ResultsByTime[0].TimePeriod.End="2026-10-02",s=>s.ResultsByTime[0].Groups.push(s.ResultsByTime[0].Groups[0])]) {
    const s=sample(); edit(s); assert.throws(()=>audit(s));
  }
});