import { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, getDocs, limit, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Trash2, Pencil, Upload } from 'lucide-react';

type Division = 'highbridge' | 'insurance' | 'tech' | 'consulting';
type Listing = { id:string; division:Division; name:string; price:number; status:string; summary:string; imageUrl:string; location:string };
const divisions: {value:Division;label:string}[] = [
 {value:'highbridge',label:'Highbridge Group / Investments'},
 {value:'insurance',label:'Heirs Insurance / Plans'},
 {value:'tech',label:'Visibyl Technologies / Packages'},
 {value:'consulting',label:'Business Consulting / Services'},
];
const blank = {id:'',division:'highbridge' as Division,name:'',price:0,status:'Available',summary:'',imageUrl:'',location:''};
export function DivisionProductsManager(){
 const [rows,setRows]=useState<Listing[]>([]),[form,setForm]=useState(blank),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 async function load(){const snap=await getDocs(collection(db,'divisionProducts'));setRows(snap.docs.map(d=>({id:d.id,...d.data()} as Listing)));}
 useEffect(()=>{void load().catch(e=>setNotice(e.message));},[]);
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);try{const id=form.id||form.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+Date.now().toString(36);await setDoc(doc(db,'divisionProducts',id),{...form,id,price:Math.max(0,Number(form.price)||0),name:form.name.trim(),summary:form.summary.trim(),updatedAt:serverTimestamp()});await load();setNotice('Listing saved and published.');setForm(blank);setOpen(false);}catch(e){setNotice(e instanceof Error?e.message:'Could not save listing.');}finally{setBusy(false);}}
 async function remove(id:string){if(!confirm('Delete this listing from the website?'))return;try{await deleteDoc(doc(db,'divisionProducts',id));await load();setNotice('Listing deleted.');}catch(e){setNotice(e instanceof Error?e.message:'Delete failed.');}}
 return <section className="space-y-5"><div className="flex justify-between items-center gap-3"><h2 className="font-display text-2xl">Division Products & Services</h2><button className="gold-button px-4 py-3" onClick={()=>{setForm(blank);setOpen(!open)}}><Upload className="inline w-4 h-4 mr-2"/>Upload Listing</button></div>
 {notice&&<p className="border border-[#C8A24D]/30 p-3 text-sm">{notice}</p>}
 {open&&<form onSubmit={save} className="bg-[#0E0E0E] border border-[#C8A24D]/30 p-5 space-y-3">
 <select value={form.division} onChange={e=>setForm({...form,division:e.target.value as Division})} className="w-full bg-[#151515] border border-white/15 p-3">{divisions.map(d=><option key={d.value} value={d.value}>{d.label}</option>)}</select>
 <input required placeholder="Listing / product / service name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full bg-[#151515] border border-white/15 p-3"/>
 <div className="grid grid-cols-2 gap-3"><input type="number" min="0" placeholder="Price / starting amount (₦)" value={form.price} onChange={e=>setForm({...form,price:Number(e.target.value)})} className="bg-[#151515] border border-white/15 p-3"/><input placeholder="Location / category" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} className="bg-[#151515] border border-white/15 p-3"/></div>
 <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} className="w-full bg-[#151515] border border-white/15 p-3"><option>Available</option><option>Open</option><option>Active</option><option>By Request</option><option>Custom Quote</option><option>Closed</option></select>
 <input placeholder="Image URL (optional)" value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})} className="w-full bg-[#151515] border border-white/15 p-3"/>
 <textarea required rows={4} placeholder="Description / details" value={form.summary} onChange={e=>setForm({...form,summary:e.target.value})} className="w-full bg-[#151515] border border-white/15 p-3"/>
 <button disabled={busy} className="gold-button w-full p-3">{busy?'Saving…':'Publish Listing'}</button><button type="button" onClick={()=>setOpen(false)} className="w-full border border-white/15 p-3">Cancel</button></form>}
 <div className="space-y-3">{rows.map(r=><article key={r.id} className="bg-[#0E0E0E] border border-white/10 p-4 flex justify-between gap-3"><div><p className="text-[#C8A24D] text-xs uppercase">{divisions.find(d=>d.value===r.division)?.label||r.division}</p><h3 className="text-lg">{r.name}</h3><p className="text-sm text-[#BEB8AA]">{r.location} · ₦{Number(r.price||0).toLocaleString()} · {r.status}</p><p className="text-sm mt-2">{r.summary}</p></div><div className="flex shrink-0 gap-2"><button aria-label="Edit listing" onClick={()=>{setForm({...blank,...r});setOpen(true);window.scrollTo({top:0,behavior:'smooth'});}}><Pencil className="w-4 h-4 text-[#DFBE73]"/></button><button aria-label="Delete listing" onClick={()=>void remove(r.id)}><Trash2 className="w-4 h-4 text-red-300"/></button></div></article>)}</div></section>;
}
