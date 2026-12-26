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
    const filter=document.createElement("input");
    filter.type="search";
    filter.placeholder="Filter services";
    filter.setAttribute("aria-label","Filter services");
    const count=document.createElement("p");
    count.setAttribute("role","status");
    filter.oninput=()=>{
      const term=filter.value.trim().toLowerCase();
      let visible=0;
      for(const row of body.rows){
        row.hidden=!row.cells[0].textContent.toLowerCase().includes(term);
        if(!row.hidden)visible++;
      }
      count.textContent=term?visible+" matching services · Summary includes all services.":"";
    };
    byId("ledger").replaceChildren(filter,count,table);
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

