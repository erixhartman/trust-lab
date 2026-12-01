const el = id => document.getElementById(id);
const money = value => value.toLocaleString('en-CA', {style:'currency',currency:'CAD'});
const percent = value => (100 * value).toFixed(1) + '%';
const title = name => name[0].toUpperCase() + name.slice(1);
function addRow(body, name, values) {
  const row = body.insertRow();
  const head = document.createElement('th');
  head.scope = 'row';
  head.textContent = title(name);
  row.append(head);
  for (const value of values) row.insertCell().textContent = value;
}
function start({results, case: event, run, cutoffs}) {
  const additionalCases = results.broad.tp - results.balanced.tp;
  const additionalDelays = results.broad.fp - results.balanced.fp;
  el('tradeoff').textContent = `Moving from balanced to broad flags ${additionalCases} more simulated fraud cases and delays ${additionalDelays} more legitimate payments.`;
  const names = ['narrow','balanced','broad'];
  for (const name of names) {
    const r = results[name];
    addRow(el('metrics'), name, [r.tp,r.fp,r.fn,r.tn,percent(r.precision),percent(r.recall),
      percent(r.fpr),money(r.flagged_cents/100),money(r.flagged_positive_cents/100)]);
  }
  function update() {
    const inputs = ['cap','cost','delay'].map(el);
    el('rows').replaceChildren();
    if (inputs.some(input => !input.validity.valid || !Number.isFinite(input.valueAsNumber))) {
      el('status').textContent = 'Enter valid values for all three assumptions.';
      return;
    }
    const [cap,cost,delay] = inputs.map(input => input.valueAsNumber);
    const feasible = names.filter(name => results[name].reviews <= cap);
    feasible.sort((a,b) => results[b].tp-results[a].tp || results[a].reviews-results[b].reviews);
    const best = feasible[0];
    el('status').textContent = best ? title(best)+' finds '+results[best].tp+' of 50 positives with '+results[best].reviews+' reviews. It captures the most positives within your capacity, with fewer reviews breaking ties.' : 'No policy fits this capacity.';
    for (const name of names) {
      const r = results[name];
      addRow(el('rows'),name,[r.reviews,r.tp+' / 50',r.fp,money(r.reviews*cost),
        (r.fp*delay/60).toLocaleString('en-CA',{maximumFractionDigits:2})+' h',r.reviews<=cap?'Fits':'Over capacity']);
    }
  }
  for (const id of ['cap','cost','delay']) el(id).addEventListener('input',update);
  update();
  el('event').textContent = event.event_id;
  el('facts').textContent = money(event.amount_cents/100)+' CAD · '+event.timestamp.slice(0,16).replace('T',' ')+' UTC';
  el('evidence').textContent = event.evidence_ids[0]+' records a simulated score of '+event.score+'/100. The inclusive review thresholds are '+names.map(n=>n+' '+cutoffs[n]).join(', ')+'.';
  const key = 'trust-lab/'+run+'/'+event.event_id;
  try { el('choice').value = localStorage.getItem(key) || ''; } catch {}
  el('open').onclick = () => {
    const panel = el('workspace');
    panel.hidden = !panel.hidden;
    el('open').setAttribute('aria-expanded',String(!panel.hidden));
    el('open').textContent = panel.hidden?'Inspect referred payment':'Close case details';
  };
  el('save').onclick = () => {
    try { localStorage.setItem(key,el('choice').value); el('saved').textContent='Disposition saved in this browser.'; }
    catch { el('saved').textContent='Browser storage unavailable. Your selection is temporary.'; }
  };
}
try {
  const response = await fetch('./data.json');
  if (!response.ok) throw Error();
  start(await response.json());
} catch { el('status').textContent='Experiment unavailable. Reload to try again.'; el('open').disabled=true; }
