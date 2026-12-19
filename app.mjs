import {audit, dollars} from "./audit.mjs";
const byId = id => document.getElementById(id);
let revision = 0;
async function display(name, read) {
  const current = ++revision;
  try {
    const result = audit(await read());
    if (revision !== current) return;
    byId("source").textContent = name;
    byId("summary").textContent = result.months.map(x => x.slice(0,7)).join(" → ") + " · Net change " + dollars(result.change) + (result.estimated ? " · Includes estimates" : "");
    const table = document.createElement("table");
    const head = table.createTHead().insertRow();
    for (const title of ["Service","Prior","Current","Change"]) head.appendChild(document.createElement("th")).textContent = title;
    const body = table.createTBody();
    for (const row of result.rows) {
      const tr = body.insertRow();
      for (const value of [row.name,...[row.before,row.after,row.change].map(dollars)]) tr.insertCell().textContent = value;
    }
    byId("ledger").replaceChildren(table);
  } catch (error) {
    if (revision !== current) return;
    byId("source").textContent = "Report could not be opened";
    byId("summary").textContent = error.message;
    byId("ledger").replaceChildren();
  }
}
function sample() {
  byId("file").value = "";
  return display("Sample report", async () => (await fetch("./sample.json")).json());
}
byId("file").onchange = event => {
  const file = event.target.files[0];
  if (file) display(file.name, async () => JSON.parse(await file.text()));
};
byId("sample").onclick = sample;
sample();