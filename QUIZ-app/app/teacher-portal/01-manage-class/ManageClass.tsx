"use client";
import { useState, type CSSProperties } from "react";

type Props = {
  years: number[];
  onAddYear: (year: number) => void;
  onSelectYear: (year: number) => void;
  onSettings: () => void;
  onBack: () => void;
  classesByYear?: Record<number, string[]>;
  onRemoveYear?: (year: number) => void;
  onEditYear?: (oldYear: number, newYear: number) => void | Promise<void>;
};
const colors = [
  { background: "#4C1D95", border: "#A78BFA" },
  { background: "#173B79", border: "#60A5FA" },
  { background: "#065F46", border: "#34D399" },
  { background: "#92400E", border: "#F59E0B" },
  { background: "#9D174D", border: "#F472B6" },
  { background: "#155E75", border: "#22D3EE" },
];
const cardStyle: CSSProperties = { width:"100%", minHeight:130, borderRadius:12, color:"#FFFFFF", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12, cursor:"pointer", fontSize:18, fontWeight:600, padding:20 };
function FolderIcon(){return <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M3 9h18"/></svg>}
function SettingsIcon(){return <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 2h4l1 3 3 1 3 3-1 3 1 3-3 3-3 1-1 3h-4l-1-3-3-1-3-3 1-3-1-3 3-3 3-1Z"/><circle cx="12" cy="12" r="3"/></svg>}
export default function ManageClass({years,onAddYear,onSelectYear,onSettings,onBack,classesByYear,onRemoveYear,onEditYear}:Props){
 const [showAddYear,setShowAddYear]=useState(false);
 const [newYear,setNewYear]=useState("");
 const [error,setError]=useState("");
 const [removeYear,setRemoveYear]=useState<number|null>(null);
 const [removeError,setRemoveError]=useState("");
 const [editYear,setEditYear]=useState<number|null>(null);
 const [editValue,setEditValue]=useState("");
 const [editError,setEditError]=useState("");
 const [editing,setEditing]=useState(false);
 const editCount=editYear===null?0:(classesByYear?.[editYear]?.length??0);
 async function confirmEdit(){
   if(editYear===null||!onEditYear||!classesByYear||editCount>0||editing)return;
   const target=Number(editValue);
   if(!/^\d{4}$/.test(editValue.trim())||target<2000||target>2100){setEditError("Enter a valid academic year.");return;}
   if(target===editYear||years.includes(target)){setEditError("This year already exists.");return;}
   setEditing(true);setEditError("");
   try{await onEditYear(editYear,target);setEditYear(null);}catch(e){setEditError(e instanceof Error?e.message:"Unable to edit year.");}finally{setEditing(false);}
 }
 const connected=!!onRemoveYear && !!classesByYear;
 const count=removeYear===null?0:(classesByYear?.[removeYear]?.length??0);
 function addYear(){const year=Number(newYear);if(!/^\d{4}$/.test(newYear.trim())||year<2000||year>2100){setError("Enter a valid academic year.");return;}if(years.includes(year)){setError("This year already exists.");return;}try{onAddYear(year);setNewYear("");setError("");setShowAddYear(false);}catch(e){setError(e instanceof Error?e.message:"Unable to save year.");}}
 function confirmRemoval(){if(removeYear===null||!connected||count>0||!onRemoveYear)return;try{onRemoveYear(removeYear);setRemoveYear(null);setRemoveError("");}catch(e){setRemoveError(e instanceof Error?e.message:"Unable to remove year.");}}
 return <section className="eduvels-manage-class">
 <button type="button" className="back-button" onClick={onBack}><span aria-hidden="true">←</span> Back</button>
 <h1>MANAGE CLASS</h1>
 <button type="button" onClick={onSettings} style={{...cardStyle,background:"#065F46",border:"2px solid #34D399"}}><SettingsIcon/>Settings</button>
 <button type="button" className="add-year" onClick={()=>{setShowAddYear(!showAddYear);setError("");}}>+ Add Year</button>
 {showAddYear&&<form className="year-form" onSubmit={e=>{e.preventDefault();addYear();}}><label htmlFor="academic-year">Academic Year</label><input id="academic-year" type="number" min={2000} max={2100} placeholder="2028" value={newYear} onChange={e=>{setNewYear(e.target.value);setError("");}}/>{error&&<p className="error" role="alert">{error}</p>}<div className="form-actions"><button type="button" className="cancel" onClick={()=>{setShowAddYear(false);setNewYear("");setError("");}}>Cancel</button><button type="submit" className="save">Save</button></div></form>}
 <div className="year-grid">{[...years].sort((a,b)=>a-b).map((year,index)=>{const color=colors[index%colors.length];return <div className="year-card" key={year}><button type="button" onClick={()=>onSelectYear(year)} style={{...cardStyle,background:color.background,border:`2px solid ${color.border}`}}><FolderIcon/>{year}</button><button type="button" className="trash edit-icon" aria-label={`Edit academic year ${year}`} title="Edit Year" onClick={()=>{setEditYear(year);setEditValue(String(year));setEditError("");}}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m16 3 5 5-12 12-6 1 1-6L16 3Z M14 5l5 5"/></svg></button><button type="button" className="trash" aria-label={`Remove academic year ${year}`} title="Remove Year" onClick={()=>{setRemoveYear(year);setRemoveError("");}}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></svg></button></div>;})}</div>
 {removeYear!==null&&<div className="overlay" onKeyDown={e=>{if(e.key==="Escape")setRemoveYear(null);}}><section className="dialog" role="dialog" aria-modal="true" aria-labelledby="remove-year-title"><h2 id="remove-year-title">REMOVE YEAR</h2><div className="dialog-body"><strong>Remove academic year {removeYear}?</strong>{!connected?<p>Removal will be available after connecting the Teacher Portal.</p>:count>0?<p className="error">This year contains {count} active class(es). Remove the classes first.</p>:<p>This year will be removed from your active list. Existing historical records must be preserved.</p>}{removeError&&<p className="error" role="alert">{removeError}</p>}<div className="form-actions"><button autoFocus type="button" className="cancel" onClick={()=>setRemoveYear(null)}>Cancel</button><button type="button" className="remove" disabled={!connected||count>0} onClick={confirmRemoval}>Remove Year</button></div></div></section></div>}
 {editYear!==null&&<div className="overlay" onKeyDown={e=>{if(e.key==="Escape"&&!editing)setEditYear(null);}}><section className="dialog" role="dialog" aria-modal="true" aria-labelledby="edit-year-title"><h2 id="edit-year-title">EDIT ACADEMIC YEAR</h2><form className="dialog-body" onSubmit={e=>{e.preventDefault();void confirmEdit();}}><label htmlFor="old-year">Current Academic Year</label><input id="old-year" value={editYear} readOnly/><label htmlFor="new-edit-year">New Academic Year</label><input autoFocus id="new-edit-year" type="number" min={2000} max={2100} value={editValue} disabled={editing} onChange={e=>{setEditValue(e.target.value);setEditError("");}}/>{!onEditYear||!classesByYear?<p>Editing will be available after connecting the Teacher Portal.</p>:editCount>0?<p className="error">This year contains active classes. Safe data migration is required before editing.</p>:null}{editError&&<p className="error" role="alert">{editError}</p>}<div className="form-actions"><button type="button" className="cancel" disabled={editing} onClick={()=>setEditYear(null)}>Cancel</button><button type="submit" className="save" disabled={!onEditYear||!classesByYear||editCount>0||editing||Number(editValue)===editYear||!editValue}>{editing?"Saving…":"Save"}</button></div></form></section></div>}
 <style jsx>{`
 .eduvels-manage-class{width:100%;padding:20px;box-sizing:border-box;background:#ffffff;color:#111827;display:flex;flex-direction:column;gap:16px;}
 .back-button{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;padding:9px 16px;background:#fff;color:#4C1D95;border:1.5px solid #4C1D95;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;}
 .back-button:hover{background:#EDE9FE;}
 .back-button:focus-visible{outline:2px solid #7045E8;outline-offset:3px;}
 h1{margin:4px 0 8px;text-align:center;font-size:22px;font-weight:700;}
 .add-year{width:100%;padding:12px;background:#ffffff;color:#4c1d95;border:1.5px solid #7c3aed;border-radius:8px;font-size:15px;font-weight:600;cursor:pointer;}
 .year-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;}
 .year-card{position:relative;min-width:0;}
 .trash{position:absolute;right:10px;top:10px;background:transparent;border:0;color:white;cursor:pointer;padding:6px;border-radius:5px;display:grid;place-items:center;}
 .edit-icon{right:44px;}
 .save:disabled,.cancel:disabled{opacity:.5;cursor:not-allowed;}
 .trash:hover,.trash:focus-visible{background:rgba(255,255,255,.2);}
 .year-form{border:1.5px solid #7c3aed;border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:12px;}
 label{font-size:14px;font-weight:600;}input{width:100%;box-sizing:border-box;padding:10px;border:1px solid #9ca3af;border-radius:6px;background:#ffffff;color:#111827;}
 .form-actions{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;}.form-actions button{padding:9px 20px;border-radius:6px;font-weight:600;cursor:pointer;}
 .cancel{background:#ffffff;color:#374151;border:1px solid #9ca3af;}.save{background:#4c1d95;color:#ffffff;border:1px solid #4c1d95;}.error{margin:0;color:#dc2626;font-size:13px;}
 .overlay{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:20px;}.dialog{width:min(460px,100%);background:white;border-radius:12px;overflow:hidden;box-shadow:0 12px 40px #0003;}.dialog h2{margin:0;padding:16px;background:#4C1D95;color:white;font-size:17px;}.dialog-body{padding:20px;display:grid;gap:14px;}.dialog-body p{margin:0;}.remove{background:#b91c1c;color:white;border:1px solid #b91c1c;}.remove:disabled{opacity:.5;cursor:not-allowed;}
 `}</style></section>;
}
