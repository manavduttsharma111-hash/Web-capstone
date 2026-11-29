import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
export default function Members() {
  const { user } = useAuth(); const [members,setMembers]=useState([]), [name,setName]=useState(''), [relationship,setRelationship]=useState('Family member'), [email,setEmail]=useState(''), [selected,setSelected]=useState(''), [error,setError]=useState(''), [message,setMessage]=useState('');
  async function load(){ try{setMembers(await api('/members'));}catch(e){setError(e.message);} }
  useEffect(()=>{load();},[]);
  async function add(e){e.preventDefault();setError('');try{await api('/members',{method:'POST',body:JSON.stringify({name,relationship})});setName('');load();}catch(e){setError(e.message);}}
  async function link(e){e.preventDefault();setError('');try{await api('/members/link-caregiver',{method:'POST',body:JSON.stringify({memberId:selected,caregiverEmail:email})});setMessage('Caregiver linked successfully.');setEmail('');}catch(e){setError(e.message);}}
  return <><div className="page-title"><p className="eyebrow">YOUR CIRCLE</p><h1>Family members</h1><p className="muted">Manage the people whose medicine routines you track.</p></div>
    {error&&<p className="error">{error}</p>}{message&&<p className="success">{message}</p>}
    {user.role==='patient'&&<div className="two-col"><form className="panel form-panel" onSubmit={add}><h3>Add a family member</h3><label>Member name<input value={name} onChange={e=>setName(e.target.value)} required /></label><label>Relationship<input value={relationship} onChange={e=>setRelationship(e.target.value)} /></label><button>Add member</button></form>
    <form className="panel form-panel" onSubmit={link}><h3>Link a caregiver</h3><p className="muted">Caregiver must first create an account using the Caregiver role.</p><label>Family member<select value={selected} onChange={e=>setSelected(e.target.value)} required><option value="">Select member</option>{members.map(m=><option key={m._id} value={m._id}>{m.name}</option>)}</select></label><label>Caregiver email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label><button disabled={!members.length}>Link caregiver</button></form></div>}
    <div className="member-grid">{members.map(m=><article className="member-card" key={m._id}><div className="avatar">{m.name.charAt(0).toUpperCase()}</div><h3>{m.name}</h3><p className="muted">{m.relationship}</p><small>{m.caregiver ? `Caregiver: ${m.caregiver.name}` : 'No caregiver linked'}</small></article>)}</div>
  </>;
}
