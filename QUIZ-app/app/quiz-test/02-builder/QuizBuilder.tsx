"use client";
import { useState, useEffect, useRef } from "react";
import MatchingQuiz, { type MatchingData, type MatchingResult } from "../03-question-types/01-MatchingQuiz";
import MCQQuiz, { type MCQData } from "../03-question-types/02-MCQQuiz";
import MultipleSelectQuiz, { type MultipleSelectData } from "../03-question-types/03-MultipleSelectQuiz";
import TrueFalseQuiz, { type TrueFalseData } from "../03-question-types/04-TrueFalseQuiz";
import RearrangeQuiz, { type RearrangeData, type Result as RearrangeResult } from "../03-question-types/07-RearrangeQuiz";
import FillintheblanksQuiz, { type FillintheblanksData, type Result as FillResult } from "../03-question-types/06-FillintheblanksQuiz";
import SequencingQuiz, { type SequencingData, type Result as SequencingResult } from "../03-question-types/08-SequencingQuiz";
import LabellingQuiz, { type LabellingData, type Result as LabellingResult } from "../03-question-types/05-LabellingQuiz";
import HotspotQuiz, { type HotspotData, type Result as HotspotResult, hotspotTotal } from "../03-question-types/10-HotspotQuiz";
import GroupSortingQuiz, { type GroupSortingData, type Result as GroupSortingResult, groupSortingTotal } from "../03-question-types/09-GroupSortingQuiz";
import ReadingPassageQuiz, { type ReadingPassageData } from "../03-question-types/11-reading-passage/ReadingPassageQuiz";
import ListeningQuiz, { type ListeningData } from "../03-question-types/12-ListeningQuiz";
import SpeakingQuiz, { type SpeakingData, type SpeakingResult } from "../03-question-types/13-SpeakingQuiz";
import CrosswordQuiz, { type CrosswordData, crosswordTotal } from "../03-question-types/14-CrosswordQuiz";
import TowerBuilderQuiz, { type TowerBuilderData } from "../03-question-types/15-TowerBuilderQuiz";
import { migrateQuizData, saveQuizData } from "../05-storage/quizStorage";
import VideoQuiz, { type VideoData, videoTotal } from "../03-question-types/12-video-quiz/VideoQuiz";
import QuizCoverPage from "../04-paper/QuizCoverPage";
import type { QuizDetails } from "../01-settings/QuizSettings";

const types = [
  "Matching",
  "Multiple Choice (MCQ)",
  "Multiple Select",
  "True or False",
  "Labelling",
  "Fill in the Blanks",
  "Rearrange",
  "Sequencing",
  "Group Sorting",
  "Hotspot",
  "Reading Passage",
  "Listening",
  "Speaking",
  "Crossword",
  "Tower Builder",
  "Video"
];
const colors = [["#6D28D9", "#6D28D9"], ["#BE185D", "#BE185D"], ["#047857", "#047857"], ["#A16207", "#A16207"], ["#1D4ED8", "#1D4ED8"], ["#B45309", "#B45309"], ["#C2410C", "#C2410C"], ["#4D7C0F", "#4D7C0F"], ["#0F766E", "#0F766E"], ["#9F1239", "#9F1239"], ["#4338CA", "#4338CA"], ["#0369A1", "#0369A1"], ["#86198F", "#86198F"], ["#3F3F46", "#3F3F46"], ["#15803D", "#15803D"], ["#0E7490", "#0E7490"]];
type SetItem = { id: number; data: MatchingData | MCQData | MultipleSelectData | TrueFalseData | RearrangeData | FillintheblanksData | SequencingData | LabellingData | HotspotData | GroupSortingData | ReadingPassageData | ListeningData | SpeakingData | CrosswordData | TowerBuilderData | VideoData; type?: string };
type Card = { id: number; type: string; mode: "edit" | "view"; data?: MatchingData | MCQData | MultipleSelectData | TrueFalseData | RearrangeData | FillintheblanksData | SequencingData | LabellingData | HotspotData | GroupSortingData | ReadingPassageData | ListeningData | SpeakingData | CrosswordData | TowerBuilderData | VideoData };
export default function QuizBuilder({details,onBack,quizId,paperPreview=false,onPublish,onQuizDetails}: {details?: QuizDetails; onBack?:()=>void; quizId?:string; paperPreview?:boolean; onPublish?:()=>void; onQuizDetails?:()=>void} = {}) {
 const [rawCards,setCards]=useState<Card[]>([]);
 const [pageConfig,setPageConfig]=useState<{pages:number[]; assignments:Record<number,number>; show:boolean; position:"left"|"center"|"right"}>({pages:[1],assignments:{},show:true,position:"center"});
 const [selectedPage,setSelectedPage]=useState(1);
 const dragId=useRef<number|null>(null);
 const [dragging,setDragging]=useState<number|null>(null);
 const [dropTarget,setDropTarget]=useState<{id:number;after:boolean}|null>(null);
 function clearDrag(){dragId.current=null;setDragging(null);setDropTarget(null);}
 async function reorderSet(source:number,target:number,after:boolean){
   if(source===target||pupil||!ready||busy.current)return;
   const from=cards.find(c=>c.id===source),to=cards.find(c=>c.id===target);
   if(!from||!to||pageOf(source)!==pageOf(target))return;
   const next=cards.filter(c=>c.id!==source);
   next.splice(next.findIndex(c=>c.id===target)+(after?1:0),0,from);
   const order=new Map(next.map((c,i)=>[c.id,i]));
   const stored=[...saved.current].sort((a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity));
   if(stored.length&&!await persist(stored))return;
   setCards(next);
 }

 const pageOf=(id:number)=>pageConfig.pages.includes(pageConfig.assignments[id])?pageConfig.assignments[id]:pageConfig.pages[0];
 const cards=[...rawCards].sort((a,b)=>pageConfig.pages.indexOf(pageOf(a.id))-pageConfig.pages.indexOf(pageOf(b.id)));
 function changePages(next:typeof pageConfig){
   if(!quizId||!ready||busy.current||pupil)return false;
   try{localStorage.setItem(`eduvels.quiz.pages.v1.${quizId}`,JSON.stringify(next));setPageConfig(next);return true;}catch{setNotice("Page settings could not be saved.");return false;}
 }
 function addPage(){const id=Date.now();if(changePages({...pageConfig,pages:[...pageConfig.pages,id]}))setSelectedPage(id);}
 function movePage(id:number,delta:number){const pages=[...pageConfig.pages],i=pages.indexOf(id),j=i+delta;if(j<0||j>=pages.length)return;[pages[i],pages[j]]=[pages[j],pages[i]];changePages({...pageConfig,pages});}
 function deletePage(id:number){if(pageConfig.pages.length<=1)return;const pages=pageConfig.pages.filter(p=>p!==id);const target=pages[Math.max(0,pageConfig.pages.indexOf(id)-1)];const assignments={...pageConfig.assignments};for(const c of cards)if(pageOf(c.id)===id)assignments[c.id]=target;if(changePages({...pageConfig,pages,assignments}))setSelectedPage(target);}

 const [pupilState,setPupil]=useState(false);
 const pupil=paperPreview||pupilState;
 const coverEnabled=Boolean(details && details.coverEnabled==="yes");
 const [coverStarted,setCoverStarted]=useState(false);
 const waitingForStart=pupil&&!paperPreview&&coverEnabled&&!coverStarted;
 const [showSets,setShowSets]=useState(true);
 const [showTypes,setShowTypes]=useState(true);
 const [focus,setFocus]=useState(false);
 const workspace=useRef<HTMLElement>(null);
 const shell=useRef<HTMLElement>(null);
 const [availableHeight,setAvailableHeight]=useState(700);
 useEffect(()=>{
   const update=()=>setAvailableHeight(Math.max(280,window.innerHeight-Math.max(0,shell.current?.getBoundingClientRect().top??0)-12));
   update(); window.addEventListener("resize",update); window.addEventListener("scroll",update,true);
   return()=>{window.removeEventListener("resize",update);window.removeEventListener("scroll",update,true);};
 },[]);
 useEffect(()=>{if(!focus)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")setFocus(false);};window.addEventListener("keydown",escape);return()=>{document.body.style.overflow=old;window.removeEventListener("keydown",escape);};},[focus]);
 function scrollPaper(id:number,behavior:ScrollBehavior="smooth"){
   const node=cardNodes.current.get(id), work=workspace.current;
   if(node&&work)work.scrollTo({top:work.scrollTop+node.getBoundingClientRect().top-work.getBoundingClientRect().top-16,behavior});
 }

 const [zoom,setZoom]=useState(100);
 const [orientation,setOrientation]=useState<"portrait"|"landscape">("landscape");
 const [current,setCurrent]=useState(1);
 const [answered,setAnswered]=useState<Record<number,boolean>>({});
 const [remaining,setRemaining]=useState(0);
 const [submitted,setSubmitted]=useState(false);
 const [liveCounts,setLiveCounts]=useState<Record<number,number>>({});
 function reportCount(id:number,count:number){setLiveCounts(old=>old[id]===count?old:{...old,[id]:count});}
 function cardCount(c:Card){if(c.type==="Crossword"||c.type==="Video")return 1;if(c.type==="Tower Builder")return liveCounts[c.id]??(c.data as TowerBuilderData|undefined)?.questions.length??10;if(c.type==="Speaking")return liveCounts[c.id]??(c.data as SpeakingData|undefined)?.questions.length??1;if(c.type==="Listening")return c.data&&"source" in c.data?1:0;if(c.type==="Reading Passage")return c.data&&"passage" in c.data?1:0;if(c.type==="Matching")return 1;const stored=c.data?("pairs" in c.data?c.data.pairs.length:("questions" in c.data?c.data.questions.length:0)):undefined;return c.mode==="view"?(stored??0):(liveCounts[c.id]??stored??((c.type==="Multiple Select"||c.type==="True or False"||c.type==="Rearrange"||c.type==="Fill in the Blanks"||c.type==="Sequencing"||c.type==="Labelling"||c.type==="Hotspot"||c.type==="Group Sorting")?1:c.type==="Matching"||c.type==="Multiple Choice (MCQ)"?3:0));}
 const matchingResults=useRef<Record<number,MatchingResult>>({});
 const gameResults=useRef<Record<number,{marks:number;totalMarks:number}>>({});
 const speakingResults=useRef<Record<string,SpeakingResult>>({});
 const listeningResults=useRef<Record<string,{questionId:string;answers:number[];marks:number;totalMarks:number}>>({});
 const [notice,setNotice]=useState("");
 const [ready,setReady]=useState(false);
 const [saving,setSaving]=useState(false);
 const [active,setActive]=useState("Matching");
 const [selectedSet,setSelectedSet]=useState<number|null>(null);
 const newSetScroll=useRef<number|null>(null);
 function goToSet(id:number,type:string){setActive(type);setSelectedSet(id);scrollPaper(id);}
 useEffect(()=>{const id=newSetScroll.current;if(id===null)return;const node=cardNodes.current.get(id);if(!node)return;newSetScroll.current=null;scrollPaper(id);},[cards]);
 const saved=useRef<SetItem[]>([]);
 const busy=useRef(false);
 const serial=useRef(0);
 const bottom=useRef<HTMLDivElement>(null);
 const cardNodes=useRef(new Map<number,HTMLElement>());
 const pendingScroll=useRef<number|null>(null);
 useEffect(()=>{
   const id=pendingScroll.current;
   if(id===null)return;
   pendingScroll.current=null;
   const frame=requestAnimationFrame(()=>scrollPaper(id,"auto"));
   return()=>cancelAnimationFrame(frame);
 },[pupil]);
 function teacherCard(){
   const boundary=(workspace.current?.getBoundingClientRect().top??0)+16;
   return cards.find(c=>{const r=cardNodes.current.get(c.id)?.getBoundingClientRect();return r&&r.bottom>boundary;})??cards[cards.length-1];
 }
 function openTeacher(){
   if(!pupil)return;
   if(activeCard){pendingScroll.current=activeCard.id;setActive(activeCard.type);setSelectedSet(activeCard.id);}
   setPupil(false);
 }
 const storageKey=quizId?`eduvels.quiz.sets.v1.${quizId}`:null;
 const minutes=Number(details?.timeLimit??0);
 const seconds=Number.isFinite(minutes)&&minutes>0?Math.max(1,Math.round(minutes*60)):0;
 const total=cards.reduce((sum,c)=>sum+cardCount(c),0);
 const activeCard=cards.find((c,i)=>{const start=1+cards.slice(0,i).reduce((n,item)=>n+cardCount(item),0);return current>=start&&current<start+cardCount(c);});
 const isTrueFalse=activeCard?.type==="True or False";
 const isRearrange=activeCard?.type==="Rearrange";
 const isFill=activeCard?.type==="Fill in the Blanks";
 const isGroupSorting=activeCard?.type==="Group Sorting";
 const groupSortingResults=useRef<Record<string,GroupSortingResult>>({});
 const isHotspot=activeCard?.type==="Hotspot";
 const hotspotResults=useRef<Record<string,HotspotResult>>({});
 const isLabelling=activeCard?.type==="Labelling";
 const labellingResults=useRef<Record<string,LabellingResult>>({});
 const isSequencing=activeCard?.type==="Sequencing";
 const sequencingResults=useRef<Record<string,SequencingResult>>({});
 const fillResults=useRef<Record<string,FillResult>>({});
 const rearrangeResults=useRef<Record<string,RearrangeResult>>({});
 const isSpeaking=activeCard?.type==="Speaking";
 const mustSave=(activeCard?.type==="Multiple Select"||isTrueFalse||isRearrange||isFill||isSequencing||isLabelling||isHotspot||isGroupSorting||isSpeaking)&&!answered[current];
 const shownSeconds=pupil?remaining:seconds;
 useEffect(()=>{if(paperPreview||!pupil||waitingForStart||submitted||seconds<=0)return;const deadline=Date.now()+seconds*1000;setRemaining(seconds);const tick=()=>{const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));setRemaining(left);if(left===0)setSubmitted(true);};const id=window.setInterval(tick,250);return()=>window.clearInterval(id);},[pupil,seconds,submitted,paperPreview,waitingForStart]);
 function openPreview(){if(!ready||busy.current)return;if(!cards.length){setNotice("Add at least one question set before opening Pupil View.");return;}const pending=cards.map((c,i)=>({c,i})).filter(({c})=>!c.data||(c.type==="Speaking"&&cardCount(c)!==(c.data as SpeakingData).questions.length));if(pending.length){setNotice("Please complete and save "+pending.map(({c,i})=>`Set ${i+1} — ${c.type}`).join("; ")+" before opening Pupil View.");return;}setNotice("");matchingResults.current={};gameResults.current={};speakingResults.current={};listeningResults.current={};rearrangeResults.current={};fillResults.current={};sequencingResults.current={};labellingResults.current={};hotspotResults.current={};groupSortingResults.current={};const target=teacherCard();const index=target?cards.findIndex(c=>c.id===target.id):-1;const start=index>=0?1+cards.slice(0,index).reduce((n,c)=>n+cardCount(c),0):1;const next=Math.max(1,Math.min(total,start));const visible=cards.find((c,i)=>{const first=1+cards.slice(0,i).reduce((n,item)=>n+cardCount(item),0);return next>=first&&next<first+cardCount(c);});pendingScroll.current=visible?.id??null;setCurrent(next);setAnswered({});setRemaining(seconds);setSubmitted(false);setCoverStarted(false);if(coverEnabled){pendingScroll.current=null;setCurrent(1);workspace.current?.scrollTo({top:0});}setPupil(true);}
 const timerText=`${String(Math.floor(shownSeconds/60)).padStart(2,"0")}:${String(shownSeconds%60).padStart(2,"0")}`;
 useEffect(()=>{let cancelled=false;setReady(false);setPageConfig({pages:[1],assignments:{},show:true,position:"center"});setSelectedPage(1);setCoverStarted(false);setPupil(false);setCards([]);setLiveCounts({});setNotice("Loading saved sets...");
 if(!storageKey){setNotice("Quiz ID missing.");return;}
 void (async()=>{try{const items=(await migrateQuizData<SetItem[]>(storageKey))??[];if(!Array.isArray(items))throw Error("Invalid storage");if(cancelled)return;try{const raw=localStorage.getItem(`eduvels.quiz.pages.v1.${quizId}`);if(raw){const cfg=JSON.parse(raw);if(Array.isArray(cfg.pages)&&cfg.pages.length&&cfg.pages.every((p:unknown)=>typeof p==="number")&&cfg.assignments&&["left","center","right"].includes(cfg.position)){setPageConfig(cfg);setSelectedPage(cfg.pages[0]);}}}catch{setNotice("Page settings could not be loaded.");}saved.current=items;serial.current=Math.max(Date.now(),...items.map(s=>s.id));setCards(items.length?items.map(s=>({id:s.id,type:s.type??"Matching",mode:"edit",data:s.data})):paperPreview?[]:[{id:++serial.current,type:"Matching",mode:"edit"}]);setReady(true);setNotice("");}catch{if(!cancelled)setNotice("Could not load saved sets. Storage has not been overwritten.");}})();return()=>{cancelled=true;};},[storageKey,paperPreview]);
 async function persist(next:SetItem[]){if(paperPreview||!ready||!storageKey||busy.current)return false;busy.current=true;setSaving(true);setNotice("Saving...");try{await saveQuizData(storageKey,next);saved.current=next;setNotice("Saved on this browser.");return true;}catch{setNotice("Not saved. IndexedDB storage may be full or blocked.");return false;}finally{busy.current=false;setSaving(false);}}
 async function save(id:number,data:MatchingData | MCQData | MultipleSelectData | TrueFalseData | RearrangeData | FillintheblanksData | SequencingData | LabellingData | HotspotData | GroupSortingData | ReadingPassageData | ListeningData | SpeakingData | CrosswordData | TowerBuilderData | VideoData,type:string){const item={id,data,type};const next=saved.current.some(s=>s.id===id)?saved.current.map(s=>s.id===id?item:s):[...saved.current,item];const order=new Map(cards.map((c,i)=>[c.id,i]));next.sort((a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity));if(!await persist(next))return false;
    setCards(old=>old.map(c=>c.id===id?{...c,data}:c));

    if(onPublish && cards.length > 0 &&
       cards.every(c => next.some(s => s.id === c.id && s.data))){
      onPublish();
    }

    {
  const dialog = document.createElement("dialog");

  dialog.style.cssText = `
    position:fixed;
    inset:0;
    margin:auto;
    width:380px;
    max-width:90vw;
    padding:30px;
    border:1px solid #C4B5FD;
    border-radius:14px;
    background:#FFFFFF;
    color:#392366;
    text-align:center;
    box-shadow:0 12px 40px #0003;
    font-family:Arial,sans-serif;
  `;

  dialog.innerHTML = `
    <div style="
      width:56px;
      height:56px;
      margin:0 auto 16px;
      border:3px solid #16A34A;
      border-radius:50%;
      color:#16A34A;
      font-size:36px;
      line-height:50px;
    ">✓</div>

    <h2 style="
      color:#166534;
      font-size:23px;
      margin:0 0 12px;
    ">Saved Successfully!</h2>

    <p style="
      font-size:14px;
      margin:0 0 24px;
    ">Your question set has been saved.</p>

    <button type="button" style="
      background:#6D28D9;
      color:#FFFFFF;
      border:1px solid #6D28D9;
      border-radius:8px;
      padding:12px 36px;
      min-width:110px;
      font-size:14px;
      cursor:pointer;
    ">OK</button>
  `;

  dialog.querySelector("button")?.addEventListener(
    "click", () => dialog.close()
  );

  dialog.addEventListener(
    "close", () => dialog.remove(),
    { once:true }
  );

  document.body.appendChild(dialog);
  dialog.showModal();
}
    return true;}
 function add(type:string){if(!ready||busy.current)return;const id=++serial.current;if(!changePages({...pageConfig,assignments:{...pageConfig.assignments,[id]:selectedPage}}))return;setActive(type);setSelectedSet(id);newSetScroll.current=id;setCards(old=>[...old,{id,type,mode:"edit"}]);}
 function selectType(type:string){add(type);}
 async function remove(id:number){if(busy.current||!window.confirm("Delete this entire question set and all questions, images, answers and marks inside it? This action cannot be undone."))return;if(saved.current.some(s=>s.id===id)&&!await persist(saved.current.filter(s=>s.id!==id)))return;setCards(old=>old.filter(c=>c.id!==id));setLiveCounts(old=>{const next={...old};delete next[id];return next;});setNotice("");}

 return <section ref={shell} style={{height:paperPreview?"100%":focus?"100dvh":availableHeight}} className={`qb ${paperPreview?"qb-paper-preview":""} ${focus?"qb-focus":""} ${pupil?`qb-pupil qb-${orientation}`:"qb-teacher"}`}><header className="qb-head" style={{position:"relative"}}>{onBack && <>
<button type="button" disabled={saving}
  onClick={() => {
    if (paperPreview) {
      onBack();
      return;
    }
    (shell.current?.querySelector(
      ".qb-save-dialog"
    ) as HTMLDialogElement)?.showModal();
  }}>
  ← Back
</button>

<dialog className="qb-save-dialog"
  style={{
    border:"1px solid #C4B5FD",
    borderRadius:14,
    padding:28,
    width:380,
    maxWidth:"90vw",
    margin:"auto",
    background:"#FFFFFF",
    color:"#392366",
    textAlign:"center",
    boxShadow:"0 12px 40px #0003"
  }}>
  <h2 style={{fontSize:22,marginBottom:12}}>
    Save Changes?
  </h2>
  <p>Do you want to save your quiz before leaving?</p>

  <div style={{
    display:"flex",
    gap:12,
    marginTop:24,
    justifyContent:"center"
  }}>
    <button data-eduvels-save-set="true" type="button"
      style={{
        background:"#6D28D9",
        color:"#FFFFFF",
        border:"1px solid #6D28D9",
        borderRadius:8,
        padding:"12px 30px"
      }}
      onClick={() => {
        const dialog = shell.current?.querySelector(
          ".qb-save-dialog"
        ) as HTMLDialogElement;

        dialog.close();

        const buttons = Array.from(
          shell.current?.querySelectorAll<HTMLButtonElement>(
            "button"
          ) ?? []
        ).filter(button =>
          button.textContent?.trim() === "Save Set"
          && !button.disabled
        );

        if (buttons.length) {
          buttons[0].click();
        }
      }}>
      SAVE
    </button>

    <button type="button"
      style={{
        background:"#FFFFFF",
        color:"#392366",
        border:"1px solid #C4B5FD",
        borderRadius:8,
        padding:"12px 30px"
      }}
      onClick={() => {
        (shell.current?.querySelector(
          ".qb-save-dialog"
        ) as HTMLDialogElement)?.close();
      }}>
      CANCEL
    </button>
  </div>
</dialog>
</>}<div className="qb-title"><h1>{details?.name||"Quiz Builder"}</h1><small>{[details?.subject,details?.year].filter(Boolean).join(" · ")}</small></div>
{!paperPreview && !pupil && onQuizDetails && (
  <button
    type="button"
    onClick={onQuizDetails}
    style={{
      position:"absolute",
      right:170,
      top:"50%",
      transform:"translateY(-50%)",
      background:"#FFF4D2",
      color:"#513800",
      border:"1px solid #B99A43",
      borderRadius:6,
      padding:"9px 13px",
      fontSize:12,
      fontWeight:600,
      whiteSpace:"nowrap",
      zIndex:10
    }}
  >Quiz Details</button>
)}
{!paperPreview&&!waitingForStart&&seconds>0&&<div className="qb-timer" style={{marginRight:48}}><span>◷ {pupil?"TIME LEFT":"TIME LIMIT"}</span><strong>{timerText}</strong></div>}{onBack && !paperPreview && (
  <button
    type="button"
    aria-label="Close Quiz Test"
    title="Return to My Quiz"
    disabled={saving}
    style={{
  background:"#FFFFFF",
  color:"#B91C1C",
  border:"1px solid #B91C1C",
  borderRadius:8,
  width:36,
  height:36,
  minWidth:36,
  padding:0,
  fontSize:22,
  fontWeight:700,
  cursor:"pointer",
  flexShrink:0,
  position:"absolute",
  left:"auto",
  right:12,
  top:"50%",
  transform:"translateY(-50%)",
  zIndex:5
}}
    onClick={() => {
      if (busy.current) return;
      if (window.confirm(
        "Return to My Quiz? Any unsaved changes will be lost."
      )) onBack();
    }}
  >×</button>
)}</header>
 {paperPreview?<div className="qb-preview-bar"><strong>Question Paper Preview</strong><span>Read only · All saved sets</span></div>:<div className="qb-main-tabs"><button type="button" aria-pressed={!pupil} onClick={openTeacher}>Teacher View</button><button type="button" aria-pressed={pupil} onClick={()=>{if(!pupil)openPreview();}}>Pupil View</button>{pupil&&<div className="qb-orientation" role="group" aria-label="Pupil page orientation"><button type="button" aria-pressed={orientation==="portrait"} onClick={()=>setOrientation("portrait")}>Portrait</button><button type="button" aria-pressed={orientation==="landscape"} onClick={()=>setOrientation("landscape")}>Landscape</button></div>}<div className="qb-zoom" role="group" aria-label="Page zoom"><button type="button" aria-label="Zoom out" disabled={zoom<=50} onClick={()=>setZoom(z=>Math.max(50,z-10))}>−</button><select aria-label="Zoom percentage" value={zoom} onChange={e=>setZoom(Number(e.target.value))}>{Array.from(new Set([50,60,70,75,80,90,100,110,120,125,130,140,150,zoom])).sort((a,b)=>a-b).map(n=><option key={n} value={n}>{n}%</option>)}</select><button type="button" aria-label="Zoom in" disabled={zoom>=150} onClick={()=>setZoom(z=>Math.min(150,z+10))}>+</button><button type="button" onClick={()=>setZoom(100)}>Reset</button></div><div className="qb-panel-controls"><button type="button" aria-pressed={focus} onClick={()=>{if(!focus){setShowSets(false);setShowTypes(false);}else{setShowSets(true);setShowTypes(true);}setFocus(v=>!v);}} aria-label={focus?"Exit Focus Mode":"Enter Focus Mode"} title={focus?"Exit Focus Mode":"Focus Mode"}>{focus?"⤢":"⛶"}</button></div></div>}{!pupil&&<div className={`qb-created-top ${showSets?"":"qb-collapsed"}`}><div className="qb-panel-head"><h3>CREATED SETS</h3><button type="button" className="qb-panel-arrow" aria-label={showSets?"Collapse created sets":"Expand created sets"} aria-expanded={showSets} onClick={()=>setShowSets(v=>!v)}>{showSets?"⌃":"⌄"}</button></div><div className="qb-created-list" hidden={!showSets}>{cards.map((c,i)=><button type="button" key={c.id} className={`qb-type ${selectedSet===c.id?"selected":""}`} style={{background:colors[Math.max(0,types.indexOf(c.type))][0],color:"white",borderColor:colors[Math.max(0,types.indexOf(c.type))][0]}} draggable={ready&&!saving} data-dragging={dragging===c.id} data-drop={dropTarget?.id===c.id?(dropTarget.after?"after":"before"):undefined} onDragStart={e=>{if(!ready||busy.current){e.preventDefault();return;}dragId.current=c.id;setDragging(c.id);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",String(c.id));}} onDragOver={e=>{const source=dragId.current;if(source===null||source===c.id||pageOf(source)!==pageOf(c.id))return;e.preventDefault();e.dataTransfer.dropEffect="move";const r=e.currentTarget.getBoundingClientRect();const after=e.clientX>r.left+r.width/2;setDropTarget(old=>old?.id===c.id&&old.after===after?old:{id:c.id,after});}} onDragLeave={e=>{if(e.relatedTarget instanceof Node&&e.currentTarget.contains(e.relatedTarget))return;setDropTarget(old=>old?.id===c.id?null:old);}} onDrop={e=>{const source=dragId.current;if(source===null||pageOf(source)!==pageOf(c.id))return;e.preventDefault();const r=e.currentTarget.getBoundingClientRect();clearDrag();void reorderSet(source,c.id,e.clientX>r.left+r.width/2);}} onDragEnd={clearDrag} onClick={()=>{if(dragId.current===null&&!busy.current)goToSet(c.id,c.type);}}><span className="qb-type-name">Set {i+1} — {c.type}</span><span className="qb-arrow">›</span></button>)}</div></div>}<div className="qb-layout" style={pupil?{gridTemplateColumns:"minmax(0,1fr)"}:!showTypes?{gridTemplateColumns:"44px minmax(0,1fr)"}:undefined}>{!pupil&&<aside className={`qb-side ${showTypes?"":"qb-side-collapsed"}`}><div className="qb-panel-head">{showTypes&&<h3>QUESTION TYPES</h3>}<button type="button" className="qb-panel-arrow" aria-label={showTypes?"Collapse question types":"Expand question types"} aria-expanded={showTypes} onClick={()=>setShowTypes(v=>!v)}>{showTypes?"‹":"›"}</button></div><div className="qb-type-list" hidden={!showTypes}>{[...types].sort((a,b)=>a.localeCompare(b)).map(t=><button type="button" key={t} disabled={!ready||saving} className={`qb-type ${active===t?"selected":""}`} style={{background:colors[types.indexOf(t)][0],color:"white",borderColor:colors[types.indexOf(t)][0]}} onClick={()=>selectType(t)}><span className="qb-dot"/><span className="qb-type-name">{t}</span><span className="qb-arrow">›</span></button>)}</div></aside>}
 <main ref={workspace} className="qb-work" tabIndex={0} aria-label="Quiz paper scrolling workspace"><div className="qb-paper" data-enlarged={zoom>100} style={{zoom:zoom/100}}>{coverEnabled&&details&&(!pupil||paperPreview||waitingForStart)&&<div style={{width:"100%",maxWidth:794,margin:"0 auto"}}><QuizCoverPage details={details} onStart={waitingForStart?()=>{setCoverStarted(true);setCurrent(1);workspace.current?.scrollTo({top:0});}:undefined}/></div>}{!pupil&&<div className="qb-page-tools"><button type="button" disabled={!ready||saving} onClick={addPage}>+ Add Page</button><label><input type="checkbox" checked={pageConfig.show} onChange={e=>changePages({...pageConfig,show:e.target.checked})}/> Show Page Number</label><select aria-label="Page number position" disabled={!pageConfig.show} value={pageConfig.position} onChange={e=>changePages({...pageConfig,position:e.target.value as typeof pageConfig.position})}><option value="center">Bottom Centre</option><option value="left">Bottom Left</option><option value="right">Bottom Right</option></select></div>}{!waitingForStart&&pageConfig.pages.map((pageId,pageIndex)=><section key={pageId} className="qb-custom-page" style={{display:pupil&&!paperPreview&&(!activeCard||pageOf(activeCard.id)!==pageId)?"none":undefined}}>{!pupil&&<div className="qb-page-tools"><button type="button" aria-pressed={selectedPage===pageId} onClick={()=>setSelectedPage(pageId)}>Page {pageIndex+1}{selectedPage===pageId?" ✓":""}</button><button type="button" disabled={pageIndex===0||saving} onClick={()=>movePage(pageId,-1)}>↑</button><button type="button" disabled={pageIndex===pageConfig.pages.length-1||saving} onClick={()=>movePage(pageId,1)}>↓</button><button type="button" disabled={pageConfig.pages.length===1||saving} onClick={()=>deletePage(pageId)}>Delete Page</button></div>}{cards.filter(c=>pageOf(c.id)===pageId).map(c=>{const i=cards.findIndex(item=>item.id===c.id);const [border,bg]=colors[Math.max(0,types.indexOf(c.type))%colors.length];const matching=c.data&&"pairs" in c.data?c.data:undefined;const mcq=c.type==="Multiple Choice (MCQ)"&&c.data&&"questions" in c.data?c.data as MCQData:undefined;const multi=c.type==="Multiple Select"&&c.data&&"questions" in c.data?c.data as MultipleSelectData:undefined;const tf=c.type==="True or False"&&c.data&&"questions" in c.data?c.data as TrueFalseData:undefined;const rearrange=c.type==="Rearrange"&&c.data&&"questions" in c.data?c.data as RearrangeData:undefined;const fill=c.type==="Fill in the Blanks"&&c.data&&"questions" in c.data?c.data as FillintheblanksData:undefined;const sequencing=c.type==="Sequencing"&&c.data&&"questions" in c.data?c.data as SequencingData:undefined;const labelling=c.type==="Labelling"&&c.data&&"questions" in c.data?c.data as LabellingData:undefined;const hotspot=c.type==="Hotspot"&&c.data&&"questions" in c.data?c.data as HotspotData:undefined;const sorting=c.type==="Group Sorting"&&c.data&&"questions" in c.data?c.data as GroupSortingData:undefined;const reading=c.type==="Reading Passage"&&c.data&&"passage" in c.data?c.data:undefined;const listening=c.type==="Listening"&&c.data&&"source" in c.data?c.data as ListeningData:undefined;const speaking=c.type==="Speaking"?c.data as SpeakingData|undefined:undefined;const count=cardCount(c);const startNumber=1+cards.slice(0,i).reduce((n,item)=>n+cardCount(item),0);const marks=(c.type==="Video"&&c.data?videoTotal(c.data as VideoData):undefined)??(c.type==="Crossword"&&c.data?crosswordTotal(c.data as CrosswordData):c.type==="Tower Builder"&&c.data?(c.data as TowerBuilderData).questions.reduce((n,q)=>n+q.marks,0):undefined)??matching?.pairs.reduce((n,p)=>n+p.marks,0)??mcq?.questions.reduce((n,q)=>n+q.marks,0)??multi?.questions.reduce((n,q)=>n+q.marks,0)??tf?.questions.reduce((n,q)=>n+q.marks,0)??rearrange?.questions.reduce((n,q)=>n+q.marks,0)??fill?.questions.reduce((n,q)=>n+q.marks,0)??sequencing?.questions.reduce((n,q)=>n+q.marks,0)??labelling?.questions.reduce((n,q)=>n+q.marks,0)??hotspot?.questions.reduce((n,q)=>n+hotspotTotal(q),0)??sorting?.questions.reduce((n,q)=>n+groupSortingTotal(q),0)??listening?.questions.reduce((n,q)=>n+q.marks,0)??speaking?.questions.reduce((n,q)=>n+q.marks,0)??0;return <article key={c.id} ref={node=>{if(node)cardNodes.current.set(c.id,node);else cardNodes.current.delete(c.id);}} className="qb-card" style={{borderColor:border,background:"#fff",display:pupil&&!paperPreview&&(current<startNumber||current>=startNumber+count)?"none":undefined}}><div className="qb-card-head" style={{background:bg,color:"#ffffff"}}><div><strong>SET {i+1} — {c.type.toUpperCase()}</strong><small>{c.data?`${c.type==="Matching"?`${matching?.pairs.length??0} pairs`:`${reading?reading.questions.length:listening?listening.questions.length:count} questions`} · ${marks} marks`:"New question set"}</small></div>{!pupil&&<div className="qb-actions"><select aria-label="Move set to page" value={pageId} disabled={saving} onChange={e=>changePages({...pageConfig,assignments:{...pageConfig.assignments,[c.id]:Number(e.target.value)}})}>{pageConfig.pages.map((p,j)=><option key={p} value={p}>Page {j+1}</option>)}</select><button type="button" className="qb-delete" disabled={saving} onClick={()=>void remove(c.id)}>Delete Set</button></div>}</div>
 <style>{`
/* STANDARD QUESTION SET FOOTER */

.qb-teacher .qb-editor-body button[data-eduvels-save-set="true"] {
  background: #6D28D9 !important;
  color: #FFFFFF !important;
  border: 1px solid #6D28D9 !important;
  border-radius: 8px !important;
  min-width: 120px !important;
  min-height: 40px !important;
  padding: 10px 20px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  margin-left: auto !important;
}

.qb-teacher .qb-editor-body
button[data-eduvels-save-set="true"]:disabled {
  opacity: 0.5 !important;
  cursor: not-allowed !important;
}

.qb-teacher .qb-editor-body
div:has(> button[data-eduvels-save-set="true"]) {
  display: flex !important;
  align-items: center !important;
  flex-wrap: wrap !important;
  gap: 12px !important;
  padding: 12px 0 !important;
  margin-top: 12px !important;
  border-top: 1px solid #DDD6FE !important;
}

.qb-teacher .qb-saved {
  color: #15803D !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  text-align: right !important;
  padding: 6px 0 !important;
}
`}</style><div className="qb-editor-body" ref={node=>{if(node){if(paperPreview)node.setAttribute("inert", "");else node.removeAttribute("inert");}}}>{(paperPreview&&!["Matching","Reading Passage","Listening","Crossword","Video"].includes(c.type)?Array.from({length:count},(_,j)=>startNumber+j):[current]).map(previewNumber=><div key={paperPreview?previewNumber:0}>{c.type==="Matching"?<MatchingQuiz onResult={r=>{matchingResults.current[c.id]=r;}} locked={paperPreview||submitted} onAnswer={(n,complete)=>setAnswered(old=>Boolean(old[n])===complete?old:{...old,[n]:complete})} pupilMode={pupil} startNumber={startNumber} onCountChange={n=>reportCount(c.id,n)} initialData={matching} onSave={data=>save(c.id,data,"Matching")}/>:c.type==="Multiple Choice (MCQ)"?<MCQQuiz activeQuestion={pupil?previewNumber:undefined} locked={paperPreview||submitted} onAnswer={n=>setAnswered(old=>({...old,[n]:true}))} pupilMode={pupil} startNumber={startNumber} onCountChange={n=>reportCount(c.id,n)} initialData={mcq} onSave={data=>save(c.id,data,c.type)}/>:c.type==="Multiple Select"?<MultipleSelectQuiz activeQuestion={pupil?previewNumber:undefined} locked={paperPreview||submitted} onAnswer={n=>{setAnswered(old=>({...old,[n]:true}));setCurrent(old=>old===n?Math.min(total,n+1):old);}} pupilMode={pupil} startNumber={startNumber} onCountChange={n=>reportCount(c.id,n)} initialData={multi} onSave={data=>save(c.id,data,c.type)}/>:c.type==="True or False"?<TrueFalseQuiz activeQuestion={pupil?previewNumber:undefined} locked={paperPreview||submitted} onAnswer={n=>{setAnswered(old=>({...old,[n]:true}));setCurrent(old=>old===n?Math.min(total,n+1):old);}} pupilMode={pupil} startNumber={startNumber} onCountChange={n=>reportCount(c.id,n)} initialData={tf} onSave={data=>save(c.id,data,c.type)}/>:c.type==="Rearrange"?<RearrangeQuiz activeQuestion={pupil?previewNumber:undefined} locked={paperPreview||submitted} onSaveAnswer={r=>{rearrangeResults.current[`${c.id}:${r.questionId}`]=r;}} onAnswer={n=>{setAnswered(old=>({...old,[n]:true}));setCurrent(old=>old===n?Math.min(total,n+1):old);}} pupilMode={pupil} startNumber={startNumber} onCountChange={n=>reportCount(c.id,n)} initialData={rearrange} onSave={data=>save(c.id,data,c.type)}/>:c.type==="Fill in the Blanks"?<FillintheblanksQuiz activeQuestion={pupil?previewNumber:undefined} locked={paperPreview||submitted} onSaveAnswer={r=>{fillResults.current[`${c.id}:${r.questionId}`]=r;}} onAnswer={n=>{setAnswered(old=>({...old,[n]:true}));setCurrent(old=>old===n?Math.min(total,n+1):old);}} pupilMode={pupil} startNumber={startNumber} onCountChange={n=>reportCount(c.id,n)} initialData={fill} onSave={data=>save(c.id,data,c.type)}/>:c.type==="Sequencing"?<SequencingQuiz activeQuestion={pupil?previewNumber:undefined} locked={paperPreview||submitted} onSaveAnswer={r=>{sequencingResults.current[`${c.id}:${r.questionId}`]=r;}} onAnswer={n=>{setAnswered(old=>({...old,[n]:true}));setCurrent(old=>old===n?Math.min(total,n+1):old);}} pupilMode={pupil} startNumber={startNumber} onCountChange={n=>reportCount(c.id,n)} initialData={sequencing} onSave={data=>save(c.id,data,c.type)}/>:c.type==="Labelling"?<LabellingQuiz activeQuestion={pupil?previewNumber:undefined} locked={paperPreview||submitted} onSaveAnswer={r=>{labellingResults.current[`${c.id}:${r.questionId}`]=r;}} onAnswer={n=>{setAnswered(old=>({...old,[n]:true}));setCurrent(old=>old===n?Math.min(total,n+1):old);}} pupilMode={pupil} startNumber={startNumber} onCountChange={n=>reportCount(c.id,n)} initialData={labelling} onSave={data=>save(c.id,data,c.type)}/>:c.type==="Hotspot"?<HotspotQuiz activeQuestion={pupil?previewNumber:undefined} locked={paperPreview||submitted} onSaveAnswer={r=>{hotspotResults.current[`${c.id}:${r.questionId}`]=r;}} onAnswer={n=>{setAnswered(old=>({...old,[n]:true}));setCurrent(old=>old===n?Math.min(total,n+1):old);}} pupilMode={pupil} startNumber={startNumber} onCountChange={n=>reportCount(c.id,n)} initialData={hotspot} onSave={data=>save(c.id,data,c.type)}/>:c.type==="Group Sorting"?<GroupSortingQuiz key={`${c.id}:${pupil}`} activeQuestion={pupil?previewNumber:undefined} locked={paperPreview||submitted} onSaveAnswer={r=>{groupSortingResults.current[`${c.id}:${r.questionId}`]=r;}} onAnswer={n=>{setAnswered(old=>({...old,[n]:true}));setCurrent(old=>old===n?Math.min(total,n+1):old);}} pupilMode={pupil} startNumber={startNumber} onCountChange={n=>reportCount(c.id,n)} initialData={sorting} onSave={data=>save(c.id,data,c.type)}/>:c.type==="Reading Passage"?<ReadingPassageQuiz key={`${c.id}:${pupil}`} initialData={reading} pupilMode={pupil} onSave={data=>save(c.id,data,c.type)}/>:c.type==="Listening"?<ListeningQuiz key={`${c.id}:${pupil}`} initialData={listening} pupilMode={pupil} startNumber={1} locked={paperPreview||submitted} onSave={data=>save(c.id,data,c.type)} onSaveAnswer={r=>{listeningResults.current[`${c.id}:${r.questionId}`]=r;const complete=Boolean(listening?.questions.every(q=>listeningResults.current[`${c.id}:${q.id}`]?.answers.length));setAnswered(old=>({...old,[startNumber]:complete}));}}/>:c.type==="Speaking"?<SpeakingQuiz key={`${c.id}:${pupil}`} initialData={speaking} pupilMode={pupil} startNumber={startNumber} activeQuestion={pupil?Math.max(0,previewNumber-startNumber):0} locked={paperPreview||submitted} onCountChange={n=>reportCount(c.id,n)} onSave={data=>save(c.id,data,c.type)} onSaveAnswer={r=>{speakingResults.current[`${c.id}:${r.questionId}`]=r;}} onAnswer={n=>{const number=startNumber+n;setAnswered(old=>({...old,[number]:true}));setCurrent(old=>old===number?Math.min(total,number+1):old);}}/> :c.type==="Crossword"?<CrosswordQuiz key={`${c.id}:${pupil}`} initialData={c.data as CrosswordData|undefined} pupilMode={pupil} locked={paperPreview||submitted} startNumber={startNumber} onSave={data=>save(c.id,data,c.type)} onAnswer={(n,complete)=>setAnswered(old=>Boolean(old[n])===complete?old:{...old,[n]:complete})} onSaveAnswer={r=>{gameResults.current[c.id]=r;}}/>:c.type==="Tower Builder"?<TowerBuilderQuiz key={`${c.id}:${pupil}`} initialData={c.data as TowerBuilderData|undefined} pupilMode={pupil} locked={paperPreview||submitted} startNumber={startNumber} activeQuestion={previewNumber} onCountChange={n=>reportCount(c.id,n)} onSave={data=>save(c.id,data,c.type)} onAnswer={n=>setAnswered(old=>({...old,[n]:true}))} onSaveAnswer={r=>{gameResults.current[c.id]=r;}}/>:c.type==="Video"?<VideoQuiz key={`${c.id}:${pupil}`} initialData={c.data as VideoData|undefined} pupilMode={pupil} locked={paperPreview||submitted} startNumber={startNumber} onSave={data=>save(c.id,data,c.type)} onAnswer={(n,complete)=>setAnswered(old=>({...old,[n]:complete}))} onSaveAnswer={r=>{gameResults.current[c.id]=r;}}/>:<div className="qb-placeholder">This question editor is not connected yet.</div>}</div>)}{!pupil&&c.data&&<div className="qb-saved">✓ Saved version available</div>}</div></article>;})}{pageConfig.show&&<footer className="qb-page-number" style={{textAlign:pageConfig.position}}>Page {pageIndex+1} of {pageConfig.pages.length}</footer>}</section>)}
 {paperPreview&&ready&&!cards.length&&<p>No saved question sets yet.</p>}{pupil&&!paperPreview&&!waitingForStart&&total>0&&<div className="qb-navigation"><div className="qb-progress"><div className="qb-progress-label"><strong>Question {current} of {total}</strong><span>{Object.values(answered).filter(Boolean).length} answered</span></div><progress max={total} value={Math.min(total,Object.values(answered).filter(Boolean).length)} aria-label="Quiz completion" /></div><div className="qb-nav-controls"><button disabled={current<=1||submitted||mustSave} onClick={()=>setCurrent(n=>n-1)}>← Previous</button><span>{current} of {total}</span>{(!(isTrueFalse||isRearrange||isFill||isSequencing||isLabelling||isHotspot||isGroupSorting||isSpeaking)||answered[current]&&current<total)&&<button disabled={current>=total||submitted||mustSave} onClick={()=>setCurrent(n=>n+1)}>{(activeCard?.type==="Reading Passage"||activeCard?.type==="Listening")?"Next Set →":"Next →"}</button>}</div><div className="qb-set-row">{cards.map((c,i)=>{const start=1+cards.slice(0,i).reduce((n,item)=>n+cardCount(item),0);const [border,bg]=colors[Math.max(0,types.indexOf(c.type))%colors.length];return <div key={c.id} className="qb-nav-set" style={{background:bg,borderColor:border}}><strong>SET {i+1}</strong><small>{c.type}</small><div className="qb-numbers">{Array.from({length:cardCount(c)},(_,j)=>start+j).map(n=><button key={n} disabled={submitted||mustSave} style={{background:current===n?undefined:answered[n]?"#84cc16":undefined}} aria-current={current===n?"step":undefined} onClick={()=>setCurrent(n)}>{n}</button>)}</div></div>})}</div><div className="qb-nav-legend"><span style={{color:"#365314"}}>■ Answered</span><span>□ Unanswered</span><span style={{color:"#be185d"}}>■ Current question</span></div><button className="qb-submit" disabled={submitted} onClick={()=>{if(window.confirm("Finish this quiz preview?"))setSubmitted(true);}}>{submitted?"Preview ended":"Submit Quiz"}</button>{submitted&&cards.filter(c=>c.type==="Matching").map((c,i)=>{const r=matchingResults.current[c.id];if(!r)return <p key={c.id}>Matching result unavailable.</p>;return <section key={c.id} style={{border:"1px solid #c4b5fd",borderRadius:10,padding:16,background:"white"}}><h3>Matching result — Set {cards.indexOf(c)+1}</h3><h2 style={{color:"#6d28d9"}}>{r.marks} / {r.totalMarks} marks ({r.totalMarks?Math.round(r.marks/r.totalMarks*10000)/100:0}%)</h2><p>Correct: {r.correct} · Wrong: {r.wrong} · Unanswered: {r.unanswered}</p><div style={{overflowX:"auto"}}><table style={{width:"100%",textAlign:"left"}}><thead><tr><th>Question</th><th>Pupil answer</th><th>Correct answer</th><th>Marks</th></tr></thead><tbody>{r.rows.map(row=><tr key={row.number} style={{color:row.status==="correct"?"#15803d":row.status==="wrong"?"#b91c1c":"#a16207"}}><td>{row.number} {row.question}</td><td>{row.answer}</td><td>{row.expected}</td><td>{row.marks}/{row.totalMarks}</td></tr>)}</tbody></table></div></section>;})}{submitted&&Object.keys(gameResults.current).length>0&&<div>Crossword, Tower Builder and Video marks: {Object.values(gameResults.current).reduce((n,r)=>n+r.marks,0)} / {Object.values(gameResults.current).reduce((n,r)=>n+r.totalMarks,0)}</div>}</div>}{notice&&<p role="status" className={notice.startsWith("Saved")?"qb-success":"qb-warning"}>{notice}</p>}<div ref={bottom}/></div></main></div>
 <style jsx>{`
 .qb-main-tabs{display:flex;justify-content:center;gap:10px;margin:0 0 20px}.qb-main-tabs button{padding:12px 24px;border:1px solid #7043e8;border-radius:8px;background:white;color:#7043e8;cursor:pointer;font-weight:bold}.qb-main-tabs button[aria-pressed=true]{background:#7043e8;color:white}.qb{font:14px Arial,sans-serif;color:#344054;background:#f5f3fb;padding:20px;border-radius:12px;min-height:100vh}.qb-head{display:flex;align-items:center;gap:16px;position:sticky;top:0;z-index:10;background:#f5f3fb;padding:10px 0;margin-bottom:24px;flex-wrap:wrap}.qb-head h1{font-size:24px;margin:0 0 8px}.qb small{display:block;color:#71809b;font-size:13px;margin-top:5px}.qb-head button,.qb-edit,.qb-view,.qb-delete{border:1px solid #b9a3f5;border-radius:6px;padding:8px 12px;background:#eee7ff;color:#7043e8;cursor:pointer}.qb-view{background:#e8f4ff;color:#1675bc;border-color:#a9cfee}.qb-delete{background:#fff0f0;color:#dc2626;border-color:#f2b6b6}.qb-timer{margin-left:auto;min-width:140px;padding:10px 16px;border:1px solid #7043e8;border-radius:10px;background:#f0eaff;color:#7043e8;text-align:center}.qb-timer span{display:block;font-size:11px;font-weight:bold}.qb-timer strong{display:block;font-size:28px;margin-top:4px;font-variant-numeric:tabular-nums}.qb-layout{display:grid;grid-template-columns:245px minmax(0,1fr);gap:18px;align-items:stretch}.qb-side{background:#f1edfa;border:1px solid #d9cdf5;border-radius:12px;padding:14px}.qb-side h3{font-size:14px;color:#7043e8;margin:0 0 16px}.qb-type-list{display:flex;flex-direction:column;gap:9px}.qb-type{display:flex;align-items:center;gap:9px;width:100%;min-height:46px;padding:12px 10px;border:1px solid #d6c5fa;border-radius:8px;background:white;color:#344054;font-size:13px;font-weight:600;text-align:left;cursor:pointer}.qb-dot{width:11px;height:11px;min-width:11px;border-radius:50%;background:#7043e8}.qb-type-name{flex:1}.qb-arrow{color:#7043e8;font-size:21px}.qb-type:hover{background:#eae2ff}.qb-type.selected{background:#7043e8;color:white}.qb-type.selected .qb-dot{background:white}.qb-type.selected .qb-arrow{color:white}.qb-work{min-width:0;display:flex;flex-direction:column;gap:20px}.qb-card{scroll-margin-top:210px;border:2px solid;border-radius:14px;background:white;padding:12px;min-width:0}.qb-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px;border-radius:8px;margin-bottom:12px;flex-wrap:wrap}.qb-actions{display:flex;gap:6px;flex-wrap:wrap}.qb-summary{padding:12px}.qb-pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 65px;gap:12px;align-items:center;margin:10px 0}.qb-pair>div{border:1px solid #ded4f5;border-radius:8px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:6px;overflow-wrap:anywhere}.qb-pair img{width:100%;height:110px;object-fit:contain}.qb-saved{font-size:12px;color:#16803c;padding:10px}.qb-placeholder{padding:24px;color:#71809b}.qb-add{width:100%;padding:15px;border:1px dashed #7043e8;border-radius:8px;background:#f1eaff;color:#7043e8;cursor:pointer}.qb-success,.qb-warning{padding:10px;border-radius:6px;font-size:13px}.qb-success{background:#edf9f0;color:#16803c}.qb-warning{background:#fff1f0;color:#b42318}.qb-overlay{position:fixed;inset:0;z-index:9999;background:#190f327a;display:flex;align-items:center;justify-content:center;padding:20px}.qb-modal{background:white;border:1px solid #d6c5fa;border-radius:16px;padding:24px;width:680px;max-width:100%;max-height:85vh;overflow:auto}.qb-modal-head{display:flex;align-items:center;justify-content:space-between}.qb-modal-head h2{color:#7043e8;margin:0}.qb-modal-head button{background:white;border:1px solid #d6c5fa;border-radius:6px;font-size:24px;cursor:pointer}.qb-modal-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:20px 0}.qb button:disabled{opacity:.55;cursor:default}@media(max-width:850px){.qb-layout{grid-template-columns:1fr}.qb-type-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}.qb{padding:10px}}

 .qb-work{width:100%;min-width:0;align-items:center}.qb-paper{box-sizing:border-box;width:100%;max-width:794px;margin:0 auto;padding:24px;background:#fff;border:1px solid #c8bddc;border-radius:4px;box-shadow:0 3px 12px #34205c12;display:flex;flex-direction:column;gap:16px;min-width:0}.qb-layout{align-items:start}.qb-side{position:sticky;top:120px;max-height:calc(100vh - 140px);overflow:auto}.qb-pupil .qb-paper :global(.mc-pupil-layout){grid-template-columns:minmax(0,1fr)}.qb-pupil .qb-paper :global(.mc-nav){position:static;max-height:none;width:100%}.qb-pupil .qb-paper :global(.mc-card){padding:12px;gap:10px}.qb-paper :global(img){max-width:100%}.qb-main-tabs{position:sticky;top:90px;z-index:9;background:#f5f3fb;padding:8px 0}.qb-paper .qb-card{padding:10px}.qb-paper .qb-card-head{padding:10px}@media(max-width:850px){.qb-paper{padding:12px}.qb-side{position:static;max-height:none}.qb-main-tabs{position:static}}
 .qb-navigation{display:flex;flex-direction:column;gap:12px}.qb-nav-controls{display:flex;align-items:center;justify-content:space-between;gap:8px}.qb-nav-controls button,.qb-numbers button{border:1px solid #b9a3f5;border-radius:6px;background:white;color:#344054;padding:8px;cursor:pointer}.qb-set-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));width:100%;gap:10px;padding-bottom:6px;align-items:stretch}.qb-nav-set{min-width:0;display:flex;flex-direction:column;border:1px solid;border-radius:9px;padding:10px;text-align:center;overflow-wrap:anywhere}.qb-numbers{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin-top:auto;padding-top:8px}.qb-numbers button{min-width:32px;flex:1 1 32px}.qb-numbers button[aria-current=step]{background:#7043e8;color:white}.qb-nav-legend{display:flex;justify-content:center;gap:16px;font-size:12px}.qb-submit{align-self:flex-end;background:#16803c;color:white;border:0;border-radius:8px;padding:12px 18px;cursor:pointer}.qb-teacher .qb-paper{max-width:794px;margin:0 auto;padding:0;background:transparent;border:0;border-radius:0;box-shadow:none;gap:20px}.qb-teacher .qb-paper .qb-card{padding:12px}.qb-teacher .qb-paper .qb-card-head{padding:14px}
 .qb-pupil.qb-landscape .qb-paper{max-width:1123px}.qb-orientation{display:flex;gap:4px;align-items:center;border:1px solid #d6c5fa;border-radius:8px;padding:3px}.qb-main-tabs .qb-orientation button{padding:8px 12px;font-size:12px}.qb-main-tabs{flex-wrap:wrap;align-items:center}
 .qb-created-list{display:flex;flex-direction:column;gap:7px;margin-bottom:20px}.qb-teacher .qb-editor-body{background:white;border-radius:10px;padding:12px;color:#344054;min-width:0}.qb-teacher .qb-card-head small{color:inherit;opacity:.85}.qb-teacher .qb-paper{gap:28px}.qb-teacher .qb-card{scroll-margin-top:210px}
 .qb-zoom{display:flex;align-items:center;gap:4px;padding:4px;border:1px solid #d6c5fa;border-radius:8px;background:white}.qb-main-tabs .qb-zoom button{padding:8px 12px;font-size:13px}.qb-zoom select{padding:8px;border:1px solid #d6c5fa;border-radius:6px;background:white;color:#7043e8}.qb-teacher .qb-card-head small{color:#e4e4e7}.qb-work{overflow-x:auto}.qb-paper{overflow-wrap:anywhere}
 .qb-work{container-type:inline-size;box-sizing:border-box;background:#e4e4e7;border-radius:8px;padding:12px;overflow-x:auto;align-items:center;min-width:0}.qb-paper,.qb-teacher .qb-paper{flex-shrink:0;width:100cqw;max-width:794px;margin:0 auto;box-sizing:border-box;background:white;padding:16px;border:1px solid #c8bddc;border-radius:4px;box-shadow:0 3px 12px #34205c12}.qb-teacher .qb-paper{max-width:794px}.qb-pupil.qb-landscape .qb-paper{max-width:1123px}.qb-work:has(.qb-paper[data-enlarged=true]){align-items:flex-start}.qb-work:has(.qb-paper[data-enlarged=true]) .qb-paper{margin-left:0;margin-right:0}
 
 /* Shared pupil-only visual theme. Individual question editors retain their own styles. */
 .qb-pupil .qb-head{background:#27272a;color:#fff;border-radius:12px;padding:14px}
 .qb-pupil .qb-head small{color:#fff}
 .qb-pupil .qb-timer{background:#be185d;color:white;border-color:#be185d}
 .qb-pupil .qb-work{background:#DDD6FE}
 .qb-pupil .qb-paper{border:0;border-radius:10px;box-shadow:0 8px 24px #18181b55}
 .qb-pupil .qb-card{border-width:3px;padding:12px;background:#fff}
 .qb-pupil .qb-card-head{color:#fff;padding:16px;border-radius:9px;font-size:16px}
 .qb-pupil .qb-card-head small{color:#fff;font-weight:600}
 .qb-pupil .qb-editor-body{background:white;border-radius:10px;min-width:0}
 .qb-pupil .qb-progress{background:#6d28d9;color:white;border-radius:10px;padding:14px;display:flex;flex-direction:column;gap:10px}
 .qb-progress-label{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
 .qb-progress progress{width:100%;height:12px;appearance:none;border:0;border-radius:8px;overflow:hidden;background:#3b0764;accent-color:#84cc16}
 .qb-progress progress::-webkit-progress-bar{background:#3b0764}
 .qb-progress progress::-webkit-progress-value{background:#84cc16;border-radius:8px}
 .qb-progress progress::-moz-progress-bar{background:#84cc16}
 .qb-pupil .qb-nav-controls button{background:#047857;color:#fff;border:0;font-weight:bold;padding:12px 16px;border-radius:9px}
 .qb-pupil .qb-nav-controls button:first-child{background:#3f3f46}
 .qb-pupil .qb-nav-controls span{font-weight:bold;color:#27272a}
 .qb-pupil .qb-nav-set{color:white;border-width:2px;padding:12px}
 .qb-pupil .qb-nav-set small{color:white}
 .qb-pupil .qb-numbers button{color:#27272a;font-weight:bold;border:2px solid white;min-height:38px}
 .qb-pupil .qb-numbers button[aria-current=step]{background:#be185d;color:white;outline:2px solid white;outline-offset:2px}
 .qb-pupil .qb-submit{background:#047857;font-weight:bold;font-size:16px;padding:14px 24px;box-shadow:0 3px 0 #064e3b}
 .qb-pupil .qb-navigation button:focus-visible{outline:3px solid #a16207;outline-offset:3px}

 .qb-teacher{background:#fff}.qb-teacher .qb-head,.qb-teacher .qb-main-tabs{background:#fff}.qb-teacher .qb-side{background:#4C1D95;border-color:#4C1D95}.qb-teacher .qb-side h3{color:white;font-weight:bold}.qb-teacher .qb-side .qb-arrow,.qb-teacher .qb-side .qb-dot{color:white}.qb-teacher .qb-side .qb-dot{background:white}.qb-teacher .qb-side .qb-type.selected{outline:3px solid #a3e635;outline-offset:1px}.qb-teacher .qb-work{background:#DDD6FE}.qb-teacher .qb-card-head small{color:white}.qb-teacher .qb-timer{background:#be185d;color:white;border-color:#be185d}.qb-teacher .qb-add{background:#27272a;color:white;border-color:#27272a;font-weight:bold}.qb-teacher .qb-delete{background:#fff;color:#9f1239;border-color:#fff}.qb-teacher .qb-editor-body{background:white}.qb-teacher .qb-card-head{font-size:16px}.qb-teacher .qb-side .qb-type:focus-visible{outline:3px solid #eab308;outline-offset:1px}

 .qb-created-top{position:sticky;top:150px;z-index:8;background:#4C1D95;color:white;border-radius:10px;padding:10px 14px;margin-bottom:14px;min-width:0}.qb-created-top h3{font-size:13px;margin:0 0 8px;color:white}.qb-created-top .qb-created-list{flex-direction:row;overflow-x:auto;gap:8px;margin:0;padding:4px 4px 8px;align-items:center}.qb-created-top .qb-type{width:auto;flex:0 0 auto;min-height:38px;padding:9px 12px;white-space:nowrap}.qb-created-top .qb-arrow{color:white}.qb-created-top .qb-type.selected{outline:3px solid #a3e635;outline-offset:1px}.qb-top-add{flex:0 0 auto;background:white;color:#6d28d9;border:0;border-radius:7px;padding:10px 14px;font-weight:bold;cursor:pointer}.qb-teacher .qb-side{top:265px;max-height:calc(100vh - 285px)}.qb-teacher .qb-card{scroll-margin-top:320px}@media(max-width:850px){.qb-created-top{position:static}.qb-teacher .qb-side{position:static;max-height:none}.qb-teacher .qb-card{scroll-margin-top:210px}}
 .qb-teacher .qb-main-tabs{margin-bottom:24px}
 .qb-created-top{padding:16px;margin-bottom:24px;top:150px;box-shadow:0 4px 12px #0002}
 .qb-created-top h3{margin-bottom:12px}
 .qb-created-top .qb-created-list{gap:12px;padding:5px 5px 10px}
 .qb-created-top .qb-type{min-height:44px;padding:10px 14px}
 .qb-teacher .qb-layout{gap:20px}
 .qb-teacher .qb-side{top:310px;max-height:calc(100vh - 330px)}
 .qb-teacher .qb-card{scroll-margin-top:330px}
 .qb-teacher .qb-paper{gap:28px}
 @media(max-width:850px){.qb-teacher .qb-side{position:static;max-height:none}.qb-teacher .qb-card{scroll-margin-top:24px}}

 .qb{box-sizing:border-box;min-height:0;display:flex;flex-direction:column;overflow:hidden;gap:16px;padding:16px}
 .qb .qb-head,.qb .qb-main-tabs,.qb .qb-created-top{position:static;flex-shrink:0;margin:0;top:auto}
 .qb .qb-head{padding:0}.qb .qb-head h1{margin:0}.qb .qb-main-tabs{flex-wrap:wrap;align-items:center;padding:0;gap:8px}
 .qb-panel-controls{display:flex;gap:6px;flex-wrap:wrap}.qb-main-tabs .qb-panel-controls button{padding:8px 10px;font-size:12px}
 .qb .qb-layout{flex:1;min-height:0;min-width:0;align-items:stretch;overflow:hidden;gap:20px}
 .qb .qb-side{position:static;max-height:none;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable}
 .qb .qb-work{height:100%;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;display:block;container-type:inline-size}
 .qb .qb-card{scroll-margin-top:16px}.qb .qb-paper{margin-top:0;margin-bottom:0}
 .qb .qb-created-top{padding:12px 16px}.qb .qb-created-list{padding-bottom:8px}
 .qb.qb-focus{position:fixed;inset:0;z-index:9000;width:100%;max-width:none;border-radius:0;background:white}
 @media(max-width:850px){.qb .qb-layout{grid-template-columns:minmax(120px,30%) minmax(0,1fr)}.qb .qb-type-list{display:flex}.qb .qb-side{padding:8px}.qb .qb-main-tabs button{padding:7px 10px}.qb{gap:10px;padding:8px}}

  .qb-panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
  .qb .qb-panel-head h3{margin:0;color:white}
  .qb-panel-arrow{display:grid;place-items:center;width:30px;height:30px;flex:0 0 30px;background:#3f3f46;color:white;border:1px solid #71717a;border-radius:6px;font-size:24px;line-height:1;cursor:pointer}
  .qb-panel-arrow:hover{background:#6d28d9}.qb-panel-arrow:focus-visible{outline:2px solid #a3e635;outline-offset:2px}
  .qb .qb-created-list[hidden],.qb .qb-type-list[hidden]{display:none}
  .qb .qb-created-top.qb-collapsed{padding:6px 16px}.qb-collapsed .qb-panel-head{margin:0}
  .qb .qb-side.qb-side-collapsed{padding:6px;overflow:hidden;scrollbar-gutter:auto}.qb-side-collapsed .qb-panel-head{justify-content:center;margin:0}

  /* Compact navigation panels; paper sizing remains unchanged. */
  .qb .qb-layout{grid-template-columns:185px minmax(0,1fr);gap:16px}
  .qb .qb-created-top,.qb .qb-side{padding:10px}
  .qb .qb-panel-head{margin-bottom:6px;gap:6px}
  .qb .qb-panel-head h3{font-size:13px}
  .qb .qb-panel-arrow{width:24px;height:24px;flex-basis:24px;font-size:18px}
  .qb .qb-created-list{gap:6px;padding:3px 4px 4px}
  .qb .qb-type-list{gap:6px;padding:3px}
  .qb .qb-created-top .qb-type{min-height:32px;padding:5px 9px;font-size:13px;gap:6px}
  .qb .qb-side .qb-type{min-height:34px;padding:5px 7px;font-size:13px;gap:6px;line-height:1.25}
  .qb .qb-type .qb-arrow{font-size:16px;line-height:1}
  .qb .qb-type .qb-dot{width:8px;height:8px;min-width:8px}
  .qb .qb-created-top.qb-collapsed .qb-panel-head,.qb .qb-side.qb-side-collapsed .qb-panel-head{margin:0}
  @media(max-width:850px){.qb .qb-layout{grid-template-columns:minmax(120px,28%) minmax(0,1fr)}}

  /* Compact shared teacher layout, matching Mini Quiz. */
  .qb.qb-teacher{background:#DDD6FE;gap:8px;padding:12px}
  .qb.qb-teacher .qb-head{background:transparent;gap:10px;padding:0;min-height:44px}
  .qb-teacher .qb-head h1{font-size:18px;line-height:1.2}
  .qb-teacher .qb-head small{margin-top:3px;font-size:12px}
  .qb-teacher .qb-timer{min-width:94px;padding:5px 10px;border-radius:8px}
  .qb-teacher .qb-timer strong{font-size:22px;margin-top:2px}
  .qb.qb-teacher .qb-main-tabs{background:#4C1D95;border-radius:9px;padding:6px 8px;gap:6px}
  .qb-teacher .qb-main-tabs>button{padding:8px 16px;border:1px solid transparent;color:white;background:#6D28D9;font-size:13px}
  .qb-teacher .qb-main-tabs>button:nth-child(2){background:#BE185D;color:white}
  .qb-teacher .qb-main-tabs>button[aria-pressed=true]{outline:2px solid white;outline-offset:1px}
  .qb-teacher .qb-zoom{padding:2px;gap:3px}
  .qb-teacher .qb-main-tabs .qb-zoom button,.qb-teacher .qb-zoom select{padding:5px 8px;font-size:12px}
  .qb.qb-teacher .qb-created-top{padding:7px 9px;box-shadow:none}
  .qb.qb-teacher .qb-created-top.qb-collapsed{padding:5px 9px}
  .qb.qb-teacher .qb-created-list{padding:3px;gap:5px}
  .qb.qb-teacher .qb-created-top .qb-type{min-height:28px;padding:4px 8px;font-size:12px}
  .qb.qb-teacher .qb-layout{gap:8px;grid-template-columns:165px minmax(0,1fr)}
  .qb.qb-teacher .qb-side{padding:7px;border-radius:8px}
  .qb.qb-teacher .qb-side.qb-side-collapsed{padding:5px}
  .qb.qb-teacher .qb-side .qb-type{min-height:30px;padding:5px 6px;font-size:12px}
  .qb.qb-teacher .qb-work{padding:4px;background:#DDD6FE;border-radius:8px}
  .qb.qb-teacher .qb-paper{padding:0;background:transparent;border:0;box-shadow:none;gap:12px}
  .qb.qb-teacher .qb-paper .qb-card{padding:0;border-width:1px;border-radius:9px;overflow:visible;background:white}
  .qb.qb-teacher .qb-paper .qb-card-head{padding:9px 12px;margin:0;border-radius:8px 8px 0 0;font-size:14px;gap:8px}
  .qb-teacher .qb-card-head small{font-size:12px;margin-top:3px}
  .qb-teacher .qb-card-head .qb-delete{padding:6px 10px;font-size:12px}
  .qb.qb-teacher .qb-editor-body{padding:8px;border-radius:0 0 8px 8px}
  @media(max-width:850px){.qb.qb-teacher{padding:8px}.qb.qb-teacher .qb-layout{grid-template-columns:minmax(110px,28%) minmax(0,1fr)}.qb.qb-teacher .qb-main-tabs{justify-content:center}}
 .qb-preview-bar{display:flex;justify-content:space-between;gap:8px;background:#4C1D95;color:white;padding:12px;border-radius:8px;flex-wrap:wrap}
 .qb.qb-paper-preview .qb-paper{max-width:794px}
 .qb.qb-paper-preview .qb-editor-body{pointer-events:none}
 .qb.qb-paper-preview .qb-head{padding:10px}

  /* Expanded teacher question-type navigation. */
  .qb.qb-teacher:not(.qb-focus){min-height:0}
  .qb.qb-teacher .qb-layout{grid-template-columns:240px minmax(0,1fr);gap:12px}
  .qb.qb-teacher:not(.qb-focus) .qb-layout{min-height:0}
  .qb.qb-teacher .qb-side:not(.qb-side-collapsed){padding:10px;display:flex;flex-direction:column;overflow:hidden}
  .qb.qb-teacher .qb-side .qb-panel-head{flex-shrink:0;margin-bottom:10px}
  .qb.qb-teacher .qb-side .qb-type-list{min-height:0;overflow-y:auto;overflow-x:hidden;gap:8px;padding:4px;scrollbar-gutter:stable}
  .qb.qb-teacher .qb-side .qb-type{min-height:40px;flex-shrink:0;padding:8px;font-size:14px;gap:7px}
  .qb.qb-teacher .qb-side .qb-type-name{min-width:0;overflow-wrap:normal}
  @media(max-width:850px){.qb.qb-teacher .qb-layout{grid-template-columns:minmax(120px,30%) minmax(0,1fr)}.qb.qb-teacher .qb-side .qb-type{font-size:12px}}

   /* Final teacher workspace visual layer */
   .qb.qb-teacher{background:#f4f6fc;border:1px solid #ded8ee;border-radius:12px;padding:8px;gap:8px;min-height:0}
   .qb.qb-teacher .qb-head{background:#fff;border:1px solid #e4def0;border-radius:10px;padding:8px 12px;min-height:44px}
   .qb-teacher .qb-head h1{font-size:18px;color:#38216b;font-weight:700}.qb-teacher .qb-head button{background:#f1eaff;color:#6335b5;border-color:#d8c8f5}
   .qb.qb-teacher .qb-main-tabs{background:#fff;border:1px solid #e4def0;justify-content:flex-start;padding:7px 10px;gap:8px}
   .qb-teacher .qb-main-tabs>button{background:#ede5ff;color:#5423b1;border:1px solid #c9b4f4}.qb-teacher .qb-main-tabs>button:nth-child(2){background:#fce7f3;color:#a51e65;border-color:#efb7d4}.qb-teacher .qb-main-tabs>button[aria-pressed=true]{background:#6535d4;color:white;outline:2px solid #bba5ef;outline-offset:1px}
   .qb-teacher .qb-zoom{margin-left:auto;background:#f6f3ff}.qb-teacher .qb-panel-controls button{background:#e8f2ff;color:#215da5;border-color:#b9d4f7}
   .qb.qb-teacher .qb-created-top{background:#fff;border:1px solid #ddd5ef;padding:8px 10px;border-radius:10px}.qb.qb-teacher .qb-panel-head h3{color:#493181;font-size:12px;letter-spacing:.35px}
   .qb.qb-teacher .qb-layout{grid-template-columns:190px minmax(0,1fr);gap:8px;min-height:0}
   .qb.qb-teacher .qb-side{background:#fff;border:1px solid #ddd5ef;border-radius:10px;padding:8px}.qb.qb-teacher .qb-side .qb-type{min-height:34px;font-size:12px;padding:7px 8px;border-radius:7px}.qb.qb-teacher .qb-side .qb-type-list{gap:6px;padding:3px}
   .qb.qb-teacher .qb-panel-arrow{background:#eee7ff;color:#5423b1;border:1px solid #d8c8f5}.qb.qb-teacher .qb-type.selected{outline:2px solid #a3e635;outline-offset:1px}.qb.qb-teacher .qb-type:hover{filter:brightness(1.12)}
   .qb.qb-teacher .qb-work{background:#eae6f4;padding:8px;border:1px solid #ddd5ef;border-radius:10px}.qb.qb-teacher .qb-paper{width:100%;gap:12px}.qb.qb-teacher .qb-paper .qb-card{border-radius:10px;box-shadow:0 2px 6px #38216b12}.qb.qb-teacher .qb-paper .qb-card-head{padding:10px 12px}.qb.qb-teacher .qb-editor-body{padding:12px}
   .qb.qb-teacher .qb-timer{background:#be185d;color:#fff;border:0;min-width:88px}.qb.qb-teacher .qb-timer strong{font-size:20px}
   @media(max-width:850px){.qb.qb-teacher .qb-layout{grid-template-columns:minmax(105px,27%) minmax(0,1fr)}.qb-teacher .qb-zoom{margin-left:0}.qb.qb-teacher .qb-editor-body{padding:6px}}


   /* Gold quiz title bar — teacher view only. */
   .qb.qb-teacher .qb-head{display:grid;grid-template-columns:minmax(90px,1fr) minmax(0,4fr) minmax(90px,1fr);align-items:center;background:linear-gradient(110deg,#D4A017,#F5D76E 50%,#D4A017);border:1px solid #A87908;border-radius:10px;padding:8px 12px;min-height:60px;gap:10px;box-shadow:0 2px 5px #78550022}
   .qb.qb-teacher .qb-head .qb-title{grid-column:2;grid-row:1;text-align:center;min-width:0;overflow-wrap:anywhere}
   .qb.qb-teacher .qb-head h1{font-size:23px;font-weight:800;color:#352300;margin:0;line-height:1.2}
   .qb.qb-teacher .qb-head .qb-title small{color:#624500;font-size:13px;font-weight:600;margin-top:4px}
   .qb.qb-teacher .qb-head>button{grid-column:1;grid-row:1;justify-self:start;background:#FFF5D6;color:#604000;border:1px solid #A87908;font-weight:700}
   .qb.qb-teacher .qb-head .qb-timer{grid-column:3;grid-row:1;justify-self:end;margin:0}
   @media(max-width:600px){.qb.qb-teacher .qb-head{grid-template-columns:auto minmax(0,1fr) auto;padding:6px;gap:5px}.qb.qb-teacher .qb-head h1{font-size:17px}.qb.qb-teacher .qb-head .qb-timer{min-width:0;padding:5px}.qb.qb-teacher .qb-head>button{padding:6px}}

   /* Gold quiz title bar — pupil view only. */
   .qb.qb-pupil .qb-head{display:grid;grid-template-columns:minmax(90px,1fr) minmax(0,4fr) minmax(90px,1fr);align-items:center;background:linear-gradient(110deg,#D4A017,#F5D76E 50%,#D4A017);border:1px solid #A87908;border-radius:10px;padding:8px 12px;min-height:60px;gap:10px;box-shadow:0 2px 5px #78550022}
   .qb.qb-pupil .qb-head .qb-title{grid-column:2;grid-row:1;text-align:center;min-width:0;overflow-wrap:anywhere}
   .qb.qb-pupil .qb-head h1{font-size:23px;font-weight:800;color:#352300;margin:0;line-height:1.2}
   .qb.qb-pupil .qb-head .qb-title small{color:#624500;font-size:13px;font-weight:600;margin-top:4px}
   .qb.qb-pupil .qb-head>button{grid-column:1;grid-row:1;justify-self:start;background:#FFF5D6;color:#604000;border:1px solid #A87908;font-weight:700}
   .qb.qb-pupil .qb-head .qb-timer{grid-column:3;grid-row:1;justify-self:end;margin:0}
   @media(max-width:600px){.qb.qb-pupil .qb-head{grid-template-columns:auto minmax(0,1fr) auto;padding:6px;gap:5px}.qb.qb-pupil .qb-head h1{font-size:17px}.qb.qb-pupil .qb-head .qb-timer{min-width:0;padding:5px}.qb.qb-pupil .qb-head>button{padding:6px}}


/* Standard A4-width teacher workspace — cover and all question sets. */
    .qb.qb-teacher .qb-paper{width:100%;max-width:794px;margin-inline:auto;box-sizing:border-box}
    .qb.qb-teacher .qb-paper .qb-card{width:100%;max-width:100%;box-sizing:border-box;min-width:0}
    .qb.qb-teacher .qb-work:has(.qb-paper[data-enlarged=true]) .qb-paper{margin-inline:auto}

 .qb-custom-page{display:flex;flex-direction:column;gap:12px;background:white;border:1px solid #ddd5ef;border-radius:6px;padding:12px;box-sizing:border-box;min-width:0;min-height:180px}
 .qb-page-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px;background:#f4efff;border-radius:6px;color:#4c1d95;font-size:12px}
 .qb-page-tools button,.qb-page-tools select,.qb-actions select{border:1px solid #c4b5fd;background:white;color:#4c1d95;border-radius:5px;padding:6px;font:inherit}
 .qb-page-tools button[aria-pressed=true]{background:#6d28d9;color:white}.qb-page-number{margin-top:auto;padding:12px 4px 4px;border-top:1px solid #e4def0;color:#555;font-size:12px}
 .qb-created-list .qb-type[draggable=true]{cursor:grab;user-select:none;transition:opacity .15s}
 .qb-created-list .qb-type[draggable=true]:active{cursor:grabbing}
 .qb-created-list .qb-type[data-dragging=true]{opacity:.55}
 .qb-created-list .qb-type[data-drop=before]{box-shadow:-4px 0 0 #16a34a}
 .qb-created-list .qb-type[data-drop=after]{box-shadow:4px 0 0 #16a34a}
 @media print{.qb-page-tools{display:none}.qb-custom-page{break-after:page}.qb-custom-page:last-child{break-after:auto}}

  /* Compact justified pupil navigation only. */
  .qb.qb-pupil .qb-navigation{gap:8px}
  .qb.qb-pupil .qb-progress{padding:8px 12px;gap:5px;font-size:12px}
  .qb.qb-pupil .qb-progress progress{height:6px}
  .qb.qb-pupil .qb-nav-controls button{padding:7px 12px;font-size:12px;border-radius:6px}
  .qb.qb-pupil .qb-nav-controls span{font-size:12px}
  .qb.qb-pupil .qb-set-row{grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:8px;padding-bottom:2px;align-items:stretch}
  .qb.qb-pupil .qb-nav-set{padding:7px 8px;gap:3px;border-radius:7px;align-items:center}
  .qb.qb-pupil .qb-nav-set strong{font-size:12px;line-height:1.2}
  .qb.qb-pupil .qb-nav-set small{font-size:11px;line-height:1.25;margin:0}
  .qb.qb-pupil .qb-numbers{width:100%;justify-content:center;gap:5px;padding-top:4px;margin-top:auto}
  .qb.qb-pupil .qb-numbers button{box-sizing:border-box;flex:0 0 28px;width:28px;min-width:28px;height:28px;min-height:28px;padding:0;font-size:12px;line-height:1;border-radius:4px;display:grid;place-items:center}
  .qb.qb-pupil .qb-nav-legend{gap:12px;flex-wrap:wrap;font-size:11px}
  .qb.qb-pupil .qb-submit{font-size:13px;padding:9px 16px;border-radius:6px}
  /* Separate pupil test and navigation panels, preserving shared zoom and width. */
  .qb.qb-pupil:not(.qb-paper-preview) .qb-paper{background:transparent;border:0;box-shadow:none;padding:0;gap:12px}
  .qb.qb-pupil:not(.qb-paper-preview) .qb-custom-page{border:1px solid #c4b5fd;border-radius:10px;padding:16px;box-shadow:0 3px 10px #34205c18}
  .qb.qb-pupil:not(.qb-paper-preview) .qb-navigation{box-sizing:border-box;width:100%;background:#fff;border:1px solid #c4b5fd;border-radius:10px;padding:16px;box-shadow:0 3px 10px #34205c18}
  /* A4-proportioned pupil test sheet; navigation stays outside the sheet. */
  .qb.qb-pupil:not(.qb-paper-preview) .qb-paper{container-type:inline-size}
  .qb.qb-pupil:not(.qb-paper-preview) .qb-custom-page{width:100%;min-height:calc(100cqw * 297 / 210);padding:clamp(16px,4cqw,38px);flex-shrink:0;overflow:visible}
  .qb.qb-pupil.qb-landscape:not(.qb-paper-preview) .qb-custom-page{min-height:calc(100cqw * 210 / 297)}
  .qb.qb-pupil:not(.qb-paper-preview) .qb-page-number{margin-top:auto}
`}</style></section>;
}
