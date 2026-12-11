"use client";
import { showMiniQuizSaved } from "./MiniQuizSavedPopup";

import { useEffect, useState } from "react";
import QuestionHeader from "../03-builder/QuestionHeader";
import MiniQuizView from "../05-preview-results/MiniQuizView";
import MiniQuizResult from "../05-preview-results/MiniQuizResult";
type Answer = { id: string; text: string; image: string; correct: boolean };
type Format = {font:string;size:number;color:string;bg:string;border:string;borderColor:string;width:number;align:"left"|"center"|"right"|"justify";bold:boolean;italic:boolean;underline:boolean};
const fmt:Format={font:"Arial",size:24,color:"#344054",bg:"#ffffff",border:"solid",borderColor:"#7043e8",width:2,align:"center",bold:true,italic:false,underline:false};
const styleFor=(f:Format)=>({fontFamily:f.font,fontSize:f.size,color:f.color,backgroundColor:f.bg,border:`${f.width}px ${f.border} ${f.borderColor}`,textAlign:f.align,fontWeight:f.bold?700:400,fontStyle:f.italic?"italic":"normal",textDecoration:f.underline?"underline":"none",padding:16,borderRadius:10,whiteSpace:"pre-wrap" as const});
type Question = { format?:Format; id: string; text: string; multiple: boolean; answers: Answer[] };
type Rules = { points: number; penalty: number; floating: boolean; speed: string; hint: boolean };
type Data = { title?:string; subtitle?:string; titleFormat?:Format; questions: Question[]; rules: Rules };
const uid = () => crypto.randomUUID();
const answer = (): Answer => ({id:uid(),text:"",image:"",correct:false});
const question = (): Question => ({id:uid(),text:"",multiple:false,answers:[answer(),answer()]});
const colors = ["#dc2626","#2563eb","#a16207","#9333ea","#047857","#c2410c"];
const defaults = (): Data => ({questions:[question()],rules:{points:10,penalty:0,floating:false,speed:"Medium",hint:true}});
export default function BalloonPopGame({quizId}: {quizId:string}) {
  return <Game key={quizId} quizId={quizId}/>;
}
function Game({quizId}:{quizId:string}) {
  const [data,setData] = useState<Data|null>(null);
  const [status,setStatus] = useState("");
  const key = `eduvels-balloon-v2-${quizId}`;
  useEffect(()=>{try {const raw=localStorage.getItem(key);setData(raw?JSON.parse(raw):defaults());}catch{setData(defaults());setStatus("Saved data could not be read.");}},[key]);
  if(!data) return <p>Loading game…</p>;
  const {questions,rules}=data;
  const change=(next:Data)=>{setData(next);setStatus("Unsaved changes");};
  const edit=(id:string, patch:Partial<Question>)=>change({...data,questions:questions.map(q=>q.id===id?{...q,...patch}:q)});
  const editAnswer=(q:Question,id:string,patch:Partial<Answer>)=>edit(q.id,{answers:q.answers.map(a=>a.id===id?{...a,...patch}:!q.multiple&&patch.correct?{...a,correct:false}:a)});
  const issues=(q:Question):string[]=>{const errors:string[]=[];if(!q.text.trim())errors.push("Enter question text.");if(q.answers.length<2)errors.push("Add at least two answers.");q.answers.forEach((a,i)=>{if(!a.text.trim()&&!a.image)errors.push(`Answer ${i+1}: enter text or upload an image.`)});if(!q.answers.some(a=>a.correct))errors.push("Select a correct answer.");if(!q.multiple&&q.answers.filter(a=>a.correct).length>1)errors.push("Select only one correct answer.");return errors;};
  const allIssues=[...(!questions.length?["Add at least one question."]:[]),...questions.flatMap((q,i)=>issues(q).map(e=>`Question ${i+1}: ${e}`))];
  const valid=allIssues.length===0;
  const save=()=>{if(!valid){setStatus("Complete every question and select correct answers.");return;}try{localStorage.setItem(key,JSON.stringify(data));setStatus("✓ Game saved");showMiniQuizSaved();;}catch{setStatus("Unable to save. Browser storage may be full.");}};
  const rule=<K extends keyof Rules,>(k:K,v:Rules[K])=>change({...data,rules:{...rules,[k]:v}});
  const teacher=<div className="bp-editor">
    <section className="bp-card bp-title-card"><div className="bp-heading">Title & Subtitle</div><div className="bp-title-fields"><label>Game title<input aria-label="Game title" value={data.title??"Balloon Pop"} onChange={e=>change({...data,title:e.target.value})}/></label><label>Subtitle<input aria-label="Subtitle" placeholder="Optional subtitle" value={data.subtitle??""} onChange={e=>change({...data,subtitle:e.target.value})}/></label></div><Formatting value={data.titleFormat??fmt} onChange={v=>change({...data,titleFormat:v})}/><div style={styleFor(data.titleFormat??fmt)}>{data.title??"Balloon Pop"}<div style={{fontSize:".75em"}}>{data.subtitle}</div></div></section>
    <details className="bp-card bp-rules"><summary>⚙ Balloon Settings</summary><div className="bp-rule-grid">
      <label>Points per correct balloon <input type="number" min={0} value={rules.points} onChange={e=>rule("points",Math.max(0,Number(e.target.value)))}/></label>
      <label>Wrong answer penalty <input type="number" min={0} value={rules.penalty} onChange={e=>rule("penalty",Math.max(0,Number(e.target.value)))}/></label>
      <label>Movement <select value={rules.floating?"floating":"static"} onChange={e=>rule("floating",e.target.value==="floating")}><option value="static">Static</option><option value="floating">Floating</option></select></label>
      <label>Speed <select value={rules.speed} onChange={e=>rule("speed",e.target.value)}>{["Slow","Medium","Fast"].map(s=><option key={s}>{s}</option>)}</select></label>
      <label><input type="checkbox" checked={rules.hint} onChange={e=>rule("hint",e.target.checked)}/> Show correct answer count</label>
    </div></details>
    {questions.map((q,i)=><QuestionHeader key={q.id} title={`Question ${i+1}`} issues={issues(q)} defaultOpen={i===0} onDelete={()=>change({...data,questions:questions.filter(x=>x.id!==q.id)})}><div className="bp-question-body"><label className="bp-label">Question text</label>
      <textarea aria-label={`Question ${i+1}`} placeholder="Enter question" value={q.text} onChange={e=>edit(q.id,{text:e.target.value})}/>
      <Formatting value={q.format??fmt} onChange={v=>edit(q.id,{format:v})}/><div className="bp-answer-toolbar"><label>Answer Type <select value={q.multiple?"multiple":"single"} onChange={e=>{const multiple=e.target.value==="multiple";const first=q.answers.find(a=>a.correct)?.id;edit(q.id,{multiple,answers:q.answers.map(a=>({...a,correct:multiple?a.correct:a.id===first}))});}}><option value="single">Single Answer</option><option value="multiple">Multiple Answers</option></select></label>
      <span className="bp-count">{q.answers.filter(a=>a.correct).length} correct selected</span></div><p className="bp-label">Answer options · Select the correct answers</p>
      {q.answers.map((a,j)=><div className={`bp-answer ${a.correct?"bp-correct":""}`} key={a.id}>
        <input aria-label={`Correct answer ${j+1}`} type={q.multiple?"checkbox":"radio"} name={`correct-${q.id}`} checked={a.correct} onChange={e=>editAnswer(q,a.id,{correct:e.target.checked})}/>
        <input aria-label={`Answer ${j+1}`} placeholder={`Answer ${j+1}`} value={a.text} onChange={e=>editAnswer(q,a.id,{text:e.target.value})}/>
        <details className="bp-picture-details" open={a.image?true:undefined}>
          <summary>{a.image?"✓ Picture ready":"＋ Image"}</summary>
          <div className="bp-picture-panel">
            <div className="bp-picture-preview">{a.image?<img src={a.image} alt="Answer preview"/>:<><span style={{fontSize:30}}>🖼️</span><strong>Picture preview</strong><small>No picture uploaded</small></>}</div>
            <div className="bp-picture-info"><strong>{a.image?"✓ Picture ready":"Add your picture"}</strong><small>Choose a picture for pupils.</small><div className="bp-picture-actions"><label className="bp-upload bp-picture-upload">{a.image?"＋ Change picture":"＋ Upload picture"}<input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>500000){setStatus("Choose an image below 500 KB.");return;}const r=new FileReader();r.onload=()=>{const image=String(r.result);setData(old=>old?{...old,questions:old.questions.map(x=>x.id===q.id?{...x,answers:x.answers.map(y=>y.id===a.id?{...y,image}:y)}:x)}:old);setStatus("Unsaved changes");};r.readAsDataURL(f);}}/></label>{a.image&&<button type="button" className="bp-picture-remove" onClick={()=>editAnswer(q,a.id,{image:""})}>Remove picture</button>}</div><small>Max 500 KB · Original picture proportions preserved.</small></div>
          </div>
        </details>
        <button type="button" disabled={q.answers.length<=2} onClick={()=>edit(q.id,{answers:q.answers.filter(x=>x.id!==a.id)})}>×</button>
      </div>)}
      <button type="button" disabled={q.answers.length>=12} onClick={()=>edit(q.id,{answers:[...q.answers,answer()]})}>+ Add Answer</button>
    </div></QuestionHeader>)}
    <div className="bp-savebar"><button type="button" onClick={()=>change({...data,questions:[...questions,question()]})}>+ Add Question</button>
<button type="button" className="bp-primary" disabled={!valid} onClick={save}>SAVE GAME</button> <span role="status">{status}</span></div>
  </div>;
  return <div className="bp"><MiniQuizView teacherView={teacher} pupilView={valid?<Player data={data}/>:<div role="alert" style={{padding:24,border:"1px solid #dc2626",borderRadius:10,color:"#b91c1c",background:"#fff4f4"}}><strong>⚠ Action Required — Game Not Ready</strong><p>Complete the following in Teacher View:</p><ul>{allIssues.map((message,i)=><li key={i}>{message}</li>)}</ul></div>}/><style jsx global>{`
  .bp{color:#344054;font-family:Arial,sans-serif}.bp-editor{padding:16px}.bp-card{border:1px solid #ddd6ef;border-radius:10px;padding:16px;margin:12px 0;background:white}.bp-row,.bp-answer{display:flex;align-items:center;gap:10px;margin-bottom:10px}.bp-row{justify-content:space-between}.bp input:not([type=checkbox]):not([type=radio]):not([type=file]),.bp textarea,.bp select{border:1px solid #dcd2fa;border-radius:5px;padding:10px;background:white;color:#344054;min-width:0}.bp textarea{width:100%;box-sizing:border-box;margin-bottom:12px}.bp-answer input:not([type=checkbox]):not([type=radio]):not([type=file]){flex:1}.bp button,.bp-upload{cursor:pointer;border:1px solid #7043e8;border-radius:6px;padding:9px;background:white;color:#7043e8}.bp button:disabled{opacity:.45;cursor:default}.bp .bp-primary{background:#7043e8;color:white}.bp-upload input{display:none}.bp-rules label{display:block;margin:10px 0}.bp-player{background:#e8f5ff;padding:24px;text-align:center;min-height:460px}.bp-balloons{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:24px;padding:24px}.bp .bp-balloon{position:relative;border:0;border-radius:50%;aspect-ratio:1/1.12;max-width:160px;width:100%;justify-self:center;color:white;font-weight:bold;overflow-wrap:anywhere;box-shadow:inset 9px 9px 12px #ffffff30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}.bp-balloon img{max-width:70%;max-height:65px;object-fit:contain}.bp-balloon:after{content:'';position:absolute;bottom:-8px;border:7px solid transparent;border-top-color:inherit}.bp .bp-popped{background:transparent!important;box-shadow:none;color:#344054;font-size:30px;opacity:1}.bp-float{animation:bpFloat ease-in-out infinite alternate}@keyframes bpFloat{from{transform:translateY(-7px)}to{transform:translateY(7px)}}@media(prefers-reduced-motion:reduce){.bp-float{animation:none}}@media(max-width:600px){.bp-answer{flex-wrap:wrap}.bp-balloons{grid-template-columns:repeat(2,minmax(0,1fr));padding:12px}}

.bp .bp-editor{padding:12px 0}.bp .bp-card{padding:14px;border-color:#ddd9eb;margin:12px 0;overflow:hidden}.bp .bp-heading{margin:-14px -14px 14px;padding:12px 14px;background:#eee7ff;color:#5b32b5;font-weight:700;display:flex;align-items:center;justify-content:space-between;gap:10px}.bp .bp-question-heading{background:#e5efff;color:#2455a4}.bp .bp-actions{display:flex;gap:6px;flex-shrink:0}.bp .bp-actions button{padding:6px 9px;font-size:12px}.bp .bp-delete{color:#b42318;border-color:#f1b8b8}.bp .bp-title-fields,.bp .bp-rule-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.bp .bp-title-fields label{display:grid;gap:6px;font-size:13px;font-weight:600}.bp .bp-format{border:1px solid #e3def0;border-radius:7px;padding:9px 12px;margin:10px 0;background:#faf9ff}.bp summary{cursor:pointer;color:#6335bf;font-weight:600;font-size:13px}.bp .bp-format summary+div{padding-top:12px}.bp .bp-format input[type=color]{width:38px;height:30px;padding:2px}.bp .bp-format input[type=number]{width:70px}.bp .bp-label{display:block;font-size:13px;font-weight:600;margin:8px 0}.bp .bp-answer-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.bp .bp-count{font-size:12px;color:#167347}.bp .bp-answer{padding:7px 9px;border:1px solid #e3e5eb;border-radius:8px;background:#f8f9fc;margin:6px 0;gap:8px}.bp .bp-answer.bp-correct{background:#e8f7ee;border-color:#a5d8b8}.bp .bp-answer input[type=checkbox],.bp .bp-answer input[type=radio]{accent-color:#16834b;width:17px;height:17px}.bp .bp-answer button,.bp .bp-upload{font-size:12px;padding:7px}.bp .bp-answer img{height:42px;object-fit:contain}.bp .bp-savebar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px;background:#f2edff;border:1px solid #ded4fa;border-radius:10px;margin-top:16px}.bp .bp-savebar .bp-primary{margin-left:auto}.bp .bp-savebar span{font-size:13px}.bp .bp-rules label{margin:4px 0}.bp .bp-rule-grid{padding-top:12px}.bp .bp-question-body textarea{min-height:65px}.bp .bp-question-body>button{margin-top:8px}@media(max-width:600px){.bp .bp-title-fields,.bp .bp-rule-grid{grid-template-columns:1fr}.bp .bp-heading{flex-wrap:wrap}.bp .bp-answer input:not([type=checkbox]):not([type=radio]):not([type=file]){min-width:100px}}

.bp .bp-answer{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center}.bp .bp-answer>button:last-child{grid-column:3;grid-row:1}.bp .bp-picture-details{grid-column:2 / -1;min-width:0}.bp .bp-picture-details>summary{width:max-content;padding:5px 9px;border:1px solid #b69be9;border-radius:6px;background:white}.bp .bp-picture-panel{display:flex;align-items:center;gap:16px;padding:14px;margin-top:8px;background:#f3edff;border:2px solid #b69be9;border-radius:10px;flex-wrap:wrap}.bp .bp-picture-preview{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:2px dashed #a99bc5;border-radius:10px;background:white;overflow:hidden;max-width:100%;color:#70569c}.bp .bp-picture-preview:not(:has(img)){width:150px;height:150px}.bp .bp-picture-preview img{display:block;width:auto!important;height:auto!important;max-width:180px!important;max-height:180px!important;object-fit:contain!important}.bp .bp-picture-info{display:grid;gap:10px;flex:1;min-width:180px;color:#392366}.bp .bp-picture-info small{color:#70569c}.bp .bp-picture-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bp .bp-picture-upload{background:#7043e8;color:white;padding:10px 14px;font-weight:600}.bp .bp-picture-upload:focus-within{outline:3px solid #b69be9}.bp .bp-picture-upload input{display:block;position:absolute;width:1px;height:1px;opacity:0}.bp .bp-picture-remove{color:#b42318;border-color:#b69be9}
  `}</style></div>;
}
function Formatting({value,onChange}:{value:Format;onChange:(v:Format)=>void}){
 const set=<K extends keyof Format,>(k:K,v:Format[K])=>onChange({...value,[k]:v});
 return <details className="bp-format"><summary>⚙ Text and box formatting</summary><div style={{display:"flex",flexWrap:"wrap",gap:12,alignItems:"center"}}>
 <label>Font <select value={value.font} onChange={e=>set("font",e.target.value)}>{["Arial","Calibri","Verdana","Times New Roman","Noto Sans Tamil"].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Size <input type="number" min={12} max={72} value={value.size} onChange={e=>set("size",Math.max(12,Math.min(72,Number(e.target.value))))}/></label>
 <label>Text <input type="color" value={value.color} onChange={e=>set("color",e.target.value)}/></label><label>Background <input type="color" value={value.bg} onChange={e=>set("bg",e.target.value)}/></label>
 <label>Border <select value={value.border} onChange={e=>set("border",e.target.value)}>{["solid","dashed","double","none"].map(x=><option key={x}>{x}</option>)}</select></label><label>Border colour <input type="color" value={value.borderColor} onChange={e=>set("borderColor",e.target.value)}/></label><label>Thickness <input type="number" min={0} max={10} value={value.width} onChange={e=>set("width",Math.max(0,Math.min(10,Number(e.target.value))))}/></label>
 <label>Alignment <select value={value.align} onChange={e=>set("align",e.target.value as Format["align"])}>{["left","center","right","justify"].map(x=><option key={x}>{x}</option>)}</select></label>{(["bold","italic","underline"] as const).map(x=><label key={x}><input type="checkbox" checked={value[x]} onChange={e=>set(x,e.target.checked)}/>{x}</label>)}
 </div></details>;
}
function Player({data}:{data:Data}){
 const [index,setIndex]=useState(0);const [choices,setChoices]=useState<Record<string,string[]>>({});const [finished,setFinished]=useState(false);
 const q=data.questions[index];const rules=data.rules;const hits=choices[q.id]??[];
 const toggle=(a:Answer)=>setChoices(old=>{const selected=old[q.id]??[];return {...old,[q.id]:selected.includes(a.id)?selected.filter(x=>x!==a.id):q.multiple?[...selected,a.id]:[a.id]};});
 const scoreFor=(q:Question)=>Math.max(0,q.answers.reduce((n,a)=>n+((choices[q.id]??[]).includes(a.id)?(a.correct?rules.points:-rules.penalty):0),0));
 const max=data.questions.reduce((n,q)=>n+q.answers.filter(a=>a.correct).length*rules.points,0);
 const restart=()=>{setIndex(0);setChoices({});setFinished(false);};
 const title=<div style={styleFor(data.titleFormat??fmt)}>{data.title??"Balloon Pop"}<div style={{fontSize:".75em"}}>{data.subtitle}</div></div>;
  if (finished) {
    return <MiniQuizResult
      gameName="Balloon Pop"
      title={data.title}
      questions={data.questions.map(q => ({
        id: q.id,
        text: q.text,
        points: scoreFor(q),
        maxPoints: q.answers.filter(a => a.correct).length * rules.points,
        answers: q.answers.map(a => ({
          ...a,
          selected: (choices[q.id] ?? []).includes(a.id)
        }))
      }))}
      onPlayAgain={restart}
    />;
  }
 return <div className="bp-player">{title}<div className="bp-row" style={{marginTop:16}}><strong>Question {index+1} of {data.questions.length}</strong><span>{hits.length} selected</span></div><div style={styleFor(q.format??fmt)}>{q.text}{rules.hint&&<div style={{fontSize:14,fontWeight:400}}>Select {q.answers.filter(a=>a.correct).length} balloon(s).</div>}</div><div className="bp-balloons">{q.answers.map((a,i)=>{const hit=hits.includes(a.id);return <button type="button" key={a.id} aria-pressed={hit} aria-label={a.text||`Image answer ${i+1}`} onClick={()=>toggle(a)} className={`bp-balloon ${rules.floating&&!hit?"bp-float":""}`} style={{background:colors[i%colors.length],borderColor:colors[i%colors.length],opacity:hit?.55:1,outline:hit?"4px solid #7043e8":"none",animationDuration:rules.speed==="Fast"?"0.7s":rules.speed==="Slow"?"2.5s":"1.5s",animationDelay:`${i*0.12}s`}}>{a.image&&<img src={a.image} alt={a.text||`Answer ${i+1}`}/>}<span>{a.text}</span>{hit&&<small>Selected</small>}</button>;})}</div><p>Click again to undo a selection.</p><div className="bp-row"><button type="button" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>Previous</button>{index<data.questions.length-1?<button type="button" className="bp-primary" onClick={()=>setIndex(i=>i+1)}>Next</button>:<button type="button" className="bp-primary" disabled={!data.questions.every(q=>(choices[q.id]??[]).length>0)} onClick={()=>setFinished(true)}>SUBMIT</button>}</div></div>;
}
