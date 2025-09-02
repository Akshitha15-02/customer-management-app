import { useState } from "react";

export default function Filters({ onApply, onClear, initial }) {
  const [q, setQ] = useState(initial?.q || "");
  const [city, setCity] = useState(initial?.city || "");
  const [state, setState] = useState(initial?.state || "");
  const [pin, setPin] = useState(initial?.pin || "");

  return (
    <div className="card">
      <div className="grid-3">
        <input className="input" placeholder="Search name, phone, email" value={q} onChange={e=>setQ(e.target.value)} />
        <input className="input" placeholder="City" value={city} onChange={e=>setCity(e.target.value)} />
        <input className="input" placeholder="State" value={state} onChange={e=>setState(e.target.value)} />
        <input className="input" placeholder="PIN" value={pin} onChange={e=>setPin(e.target.value)} />
      </div>
      <div className="actions" style={{marginTop: 10}}>
        <button className="button" onClick={()=>onApply({ q, city, state, pin })}>Apply Filters</button>
        <button className="button secondary" onClick={()=>{ setQ(""); setCity(""); setState(""); setPin(""); onClear(); }}>Clear</button>
      </div>
    </div>
  )
}
