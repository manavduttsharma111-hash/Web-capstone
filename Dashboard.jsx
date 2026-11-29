import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
export default function Dashboard() {
  const [schedule, setSchedule] = useState([]), [refills, setRefills] = useState([]), [members, setMembers] = useState([]), [error, setError] = useState('');
  useEffect(() => { Promise.all([api('/doses/today'), api('/reports/refills'), api('/members')]).then(([s,r,m]) => { setSchedule(s); setRefills(r); setMembers(m); }).catch(e => setError(e.message)); }, []);
  const taken = schedule.filter(x => x.status === 'taken').length;
  return <><section className="hero"><div><p className="eyebrow">FAMILY CARE, MADE SIMPLE</p><h1>Good care starts with a little reminder.</h1><p>Keep family schedules organised and medicine stock visible.</p><Link className="button-link" to="/schedule">View today's schedule</Link></div><div className="hero-icon">✚</div></section>
    {error && <p className="error">{error}</p>}<div className="stats"><article className="stat"><span>Family members</span><strong>{members.length}</strong></article><article className="stat"><span>Today's doses</span><strong>{schedule.length}</strong></article><article className="stat"><span>Marked taken</span><strong>{taken}/{schedule.length}</strong></article><article className="stat alert"><span>Refills needed</span><strong>{refills.length}</strong></article></div>
    <div className="section-heading"><div><p className="eyebrow">OVERVIEW</p><h2>Quick glance</h2></div><Link to="/reports">View reports →</Link></div>
    <div className="two-col"><section className="panel"><h3>Upcoming today</h3>{schedule.length ? schedule.slice(0,5).map(x => <div className="list-row" key={x._id}><div><b>{x.medicine.name}</b><small>{x.member.name} · {x.medicine.dose}</small></div><span className={x.status === 'taken' ? 'pill done' : 'pill'}>{new Date(x.scheduledAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})} · {x.status}</span></div>) : <p className="muted">No doses scheduled yet. Add a medicine to get started.</p>}</section>
    <section className="panel"><h3>Refill watch</h3>{refills.length ? refills.slice(0,5).map(x => <div className="list-row" key={x.medicineId}><div><b>{x.medicine}</b><small>{x.member} · {x.stock} units left</small></div><span className="pill warning">{x.estimatedDaysLeft} days left</span></div>) : <p className="muted">No low-stock medicines right now.</p>}</section></div>
  </>;
}
