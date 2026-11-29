import { useEffect, useState } from 'react';
import { api } from '../api';
export default function Reports() {
 const [weekly,setWeekly]=useState([]),[refills,setRefills]=useState([]),[error,setError]=useState('');
 useEffect(()=>{Promise.all([api('/reports/weekly'),api('/reports/refills')]).then(([w,r])=>{setWeekly(w);setRefills(r);}).catch(e=>setError(e.message));},[]);
 return <><div className="page-title"><p className="eyebrow">INSIGHTS</p><h1>Reports & refill alerts</h1><p className="muted">A simple view of recent routine tracking and stock levels.</p></div>{error&&<p className="error">{error}</p>}
 <div className="two-col"><section className="panel"><h3>Weekly adherence</h3><p className="muted">Based on dose logs created for the last 7 days.</p>{weekly.map(x=><div className="adherence" key={x.member}><div className="list-row"><b>{x.member}</b><strong>{x.adherencePercent}%</strong></div><div className="progress"><span style={{width:`${x.adherencePercent}%`}} /></div><small>{x.taken} of {x.totalScheduled} scheduled doses marked taken</small></div>)}{!weekly.length&&<p className="muted">No dose logs yet.</p>}</section>
 <section className="panel"><h3>Refill needed in 3 days</h3>{refills.length?refills.map(x=><div className="list-row" key={x.medicineId}><div><b>{x.medicine}</b><small>{x.member} · {x.stock} units left</small></div><span className="pill warning">{x.estimatedDaysLeft} day(s)</span></div>):<p className="muted">No refill alerts. Stock levels look okay.</p>}</section></div>
 </>;
}
