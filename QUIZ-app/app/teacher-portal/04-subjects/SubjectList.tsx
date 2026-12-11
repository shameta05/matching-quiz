"use client";
import { useState } from "react";

type Props = {
  year: number;
  className: string;
  subjects: string[];
  onAddSubject: (subjectName: string) => void;
  onSelectSubject: (subjectName: string) => void;
  onEditSubject?: (oldName: string, newName: string) => void;
  onRemoveSubject?: (subjectName: string) => void;
  onBack: () => void;
  onOpenPupils?: () => void;
};
const colors = [["#4C1D95","#A78BFA"],["#173B79","#60A5FA"],["#065F46","#34D399"],["#92400E","#FBBF24"],["#9D174D","#F472B6"],["#155E75","#22D3EE"]];
const normalize = (s: string) => s.trim().replace(/\s+/g," ").toUpperCase();
function FolderIcon() { return <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M3 9h18"/></svg>; }
function ActionIcon({edit}:{edit:boolean}) {return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{edit?<><path d="m16 3 5 5M4 20l4-1L21 6a2 2 0 0 0-3-3L5 16z"/></>:<><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></>}</svg>}
export default function SubjectList({year,className,subjects,onAddSubject,onSelectSubject,onEditSubject,onRemoveSubject,onBack,onOpenPupils}:Props) {
 const [adding,setAdding]=useState(false);
 const [subjectName,setSubjectName]=useState("");
 const [error,setError]=useState("");
 const [action,setAction]=useState<{kind:"edit"|"remove";subject:string}|null>(null);
 const [draft,setDraft]=useState("");
 const [actionError,setActionError]=useState("");
 function closeForm(){setAdding(false);setSubjectName("");setError("");}
 function saveSubject(){const name=normalize(subjectName);if(!name){setError("Enter subject name.");return;}if(subjects.some(s=>normalize(s)===name)){setError("This subject already exists.");return;}try{onAddSubject(name);closeForm();}catch(e){setError(e instanceof Error?e.message:"Unable to save subject.");}}
 function openAction(kind:"edit"|"remove",subject:string){setAction({kind,subject});setDraft(subject);setActionError("");}
 function confirmAction(){if(!action)return;try{if(action.kind==="edit"){if(!onEditSubject)return;const name=normalize(draft);if(!name)throw new Error("Enter subject name.");if(subjects.some(s=>s!==action.subject&&normalize(s)===name))throw new Error("This subject already exists.");onEditSubject(action.subject,name);}else{if(!onRemoveSubject)return;onRemoveSubject(action.subject);}setAction(null);}catch(e){setActionError(e instanceof Error?e.message:"Unable to update subject.");}}
 return <section className="subject-list" aria-label={`${year} ${className} Subjects`}>
 <div className="top-row"><button type="button" className="back-button" onClick={onBack}>← Back</button></div>
 <h1>{className}</h1>
 {onOpenPupils && <button type="button" className="subject-card" style={{background:"#065F46",border:"2px solid #34D399"}} onClick={onOpenPupils}><FolderIcon/><span>PUPILS</span></button>}
 <button type="button" className="add-subject-button" onClick={()=>{if(adding)closeForm();else{setAdding(true);setSubjectName("");setError("");}}}>+ Add Subject</button>
 {adding&&<form className="add-form" onSubmit={e=>{e.preventDefault();saveSubject();}}><div className="field"><label htmlFor="subject-name">Subject Name</label><input id="subject-name" value={subjectName} placeholder="Enter subject name" dir="auto" autoFocus onChange={e=>{setSubjectName(e.target.value.toUpperCase());setError("");}}/></div>{error&&<p className="error" role="alert">{error}</p>}<div className="form-actions"><button type="button" className="cancel-button" onClick={closeForm}>Cancel</button><button type="submit" className="save-button" disabled={!subjectName.trim()}>Save</button></div></form>}
 <div className="subject-grid">{subjects.map((subject,index)=>{const color=colors[index%colors.length];return <div className="card-wrap" key={subject}><button type="button" className="subject-card" style={{background:color[0],border:`2px solid ${color[1]}`}} onClick={()=>onSelectSubject(subject)}><FolderIcon/><span dir="auto">{subject}</span></button><div className="card-actions"><button type="button" title="Edit subject" aria-label={`Edit ${subject}`} onClick={()=>openAction("edit",subject)}><ActionIcon edit/></button><button type="button" title="Remove subject" aria-label={`Remove ${subject}`} onClick={()=>openAction("remove",subject)}><ActionIcon edit={false}/></button></div></div>;})}</div>
 {subjects.length===0&&!adding&&<p className="empty">No subjects added</p>}
 {action&&<div className="overlay" onKeyDown={e=>{if(e.key==="Escape")setAction(null);}}><form className="popup" role="dialog" aria-modal="true" aria-labelledby="subject-action-title" onSubmit={e=>{e.preventDefault();confirmAction();}}><h2 id="subject-action-title">{action.kind==="edit"?"EDIT SUBJECT":"REMOVE SUBJECT"}</h2><div className="popup-body"><strong>{year} · {className}</strong>{action.kind==="edit"?<div className="field"><label htmlFor="edit-subject">Subject Name</label><input autoFocus id="edit-subject" dir="auto" value={draft} onChange={e=>{setDraft(e.target.value.toUpperCase());setActionError("");}}/></div>:<><strong>Remove {action.subject}?</strong><p>This will remove the subject from your active list. Historical records must be preserved.</p></>}{!(action.kind==="edit"?onEditSubject:onRemoveSubject)&&<p className="error">This action is not connected yet.</p>}{actionError&&<p className="error" role="alert">{actionError}</p>}<div className="form-actions"><button autoFocus={action.kind==="remove"} type="button" className="cancel-button" onClick={()=>setAction(null)}>Cancel</button><button type="submit" className={action.kind==="edit"?"save-button":"remove-button"} disabled={action.kind==="edit"?!onEditSubject||!draft.trim():!onRemoveSubject}>{action.kind==="edit"?"Save":"Remove Subject"}</button></div></div></form></div>}
 <style jsx>{`
 .subject-list{width:100%;box-sizing:border-box;padding:20px;background:#fff;color:#111827;display:flex;flex-direction:column;gap:16px}
 .top-row{display:flex;align-items:center}.back-button{padding:8px 16px;border:1px solid #7c3aed;border-radius:6px;background:#fff;color:#4c1d95;font-weight:600;cursor:pointer}h1{margin:4px 0 8px;text-align:center;font-size:24px;font-weight:700}
 .add-subject-button{width:100%;padding:13px 18px;border:2px solid #7c3aed;border-radius:8px;background:#fff;color:#4c1d95;font-size:15px;font-weight:600;cursor:pointer}
 .add-form{padding:18px;border:1px solid #7c3aed;border-radius:10px;display:flex;flex-direction:column;gap:14px}.field{display:flex;flex-direction:column;gap:8px}label{font-size:14px;font-weight:600}input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #94a3b8;border-radius:6px;background:#fff;color:#111827;font-family:inherit;font-size:15px}
 .form-actions{display:flex;justify-content:flex-end;gap:10px}.cancel-button{padding:9px 18px;border:1px solid #7c3aed;border-radius:6px;background:#fff;color:#4c1d95;font-weight:600;cursor:pointer}.save-button,.remove-button{padding:9px 24px;border:1px solid #34d399;border-radius:6px;background:#065f46;color:#fff;font-weight:600;cursor:pointer}.remove-button{background:#b91c1c;border-color:#b91c1c}
 .subject-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.card-wrap{position:relative;min-width:0;display:flex}.subject-card{width:100%;min-height:100px;padding:20px;border-radius:12px;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-size:17px;font-weight:600;text-align:center;cursor:pointer;overflow-wrap:anywhere}.subject-card:hover{filter:brightness(1.1)}
 .card-actions{position:absolute;top:5px;right:5px;display:flex;gap:2px}.card-actions button{display:grid;place-items:center;width:26px;height:26px;background:transparent;color:#fff;border:0;border-radius:4px;cursor:pointer}.card-actions button:hover{background:#ffffff30}
 .error{margin:0;color:#b91c1c;font-size:13px}.empty{padding:20px;text-align:center;color:#6b7280;font-size:14px}button:disabled{opacity:.5;cursor:not-allowed}button:focus-visible,input:focus-visible{outline:2px solid #7c3aed;outline-offset:2px}
 .overlay{position:fixed;inset:0;background:#0006;z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px}.popup{width:100%;max-width:460px;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 12px 40px #0004}.popup h2{margin:0;padding:16px;background:#4c1d95;color:#fff;font-size:17px}.popup-body{padding:20px;display:flex;flex-direction:column;gap:14px}.popup-body p{margin:0}
 @media(max-width:600px){.subject-list{padding:14px}.subject-card{min-height:100px;padding:14px;font-size:14px}.card-actions button{width:22px;height:22px}}
 `}</style></section>;
}
