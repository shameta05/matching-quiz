"use client";

export type ResultAnswer = { id: string; text: string; image?: string; correct: boolean; selected: boolean };
export type ResultQuestion = { id: string; text: string; points: number; maxPoints: number; answers: ResultAnswer[] };
type Props = { gameName: string; title?: string; questions: ResultQuestion[]; onPlayAgain: () => void };

export default function MiniQuizResult({ gameName, title, questions, onPlayAgain }: Props) {
  const total = questions.reduce((n,q)=>n+q.points,0);
  const max = questions.reduce((n,q)=>n+q.maxPoints,0);
  const percent = max > 0 ? Math.round(total/max*100) : 0;
  const perfect = questions.filter(q=>q.answers.length>0 && q.answers.every(a=>a.correct===a.selected)).length;
  const message = percent===100 ? "Excellent Work!" : percent>=80 ? "Well Done!" : percent>=50 ? "Good Job!" : "Keep Trying!";
  const trophy = percent>=80 ? "🏆" : percent>=50 ? "🌟" : "💪";
  return <section className="mqr">
    <header className="mqr-hero">
      {percent>=80 && <div className="mqr-confetti" aria-hidden="true">{Array.from({length:24},(_,i)=><i key={i} style={{left:`${i*100/24}%`,background:["#fde047","#fb7185","#67e8f9","#86efac"][i%4],animationDelay:`${i%8*0.12}s`}} />)}</div>}
      <div className="mqr-trophy" aria-hidden="true">{trophy}</div>
      <h1>{message}</h1><p>{title || gameName} — Game Completed!</p>
      <div className="mqr-stars" aria-label={`${percent>=80?3:percent>=50?2:1} stars`}>{percent>=80?"⭐⭐⭐":percent>=50?"⭐⭐":"⭐"}</div>
    </header>
    <div className="mqr-stats">
      <div style={{background:"#fef3c7",color:"#92400e"}}><span>⭐</span><strong>{total} / {max}</strong>Total Points</div>
      <div style={{background:"#dcfce7",color:"#166534"}}><span>🎯</span><strong>{percent}%</strong>Achievement</div>
      <div style={{background:"#dbeafe",color:"#1e40af"}}><span>🏅</span><strong>{perfect} / {questions.length}</strong>Fully Correct Questions</div>
    </div>
    <h2>📝 Answer Review</h2>
    {questions.map((q,i)=><article key={q.id} className="mqr-question">
      <div className="mqr-heading" style={{background:i%2?"#dbeafe":"#ede9fe"}}><strong>{i+1}. {q.text}</strong><span>⭐ {q.points} / {q.maxPoints}</span></div>
      {q.answers.map(a=>{
        const state = a.selected ? (a.correct ? ["#dcfce7","#166534","✓","Correct answer selected"] : ["#fee2e2","#991b1b","✕","Wrong answer selected"]) : (a.correct ? ["#fef3c7","#92400e","!","Correct answer missed"] : ["#f3f4f6","#4b5563","–","Incorrect option not selected"]);
        return <div key={a.id} className="mqr-answer" style={{background:state[0],color:state[1]}}><b aria-hidden="true">{state[2]}</b>{a.image&&<img src={a.image} alt={a.text||"Answer image"}/>}<strong>{a.text}</strong><span>{state[3]}</span></div>;
      })}
    </article>)}
    <button type="button" className="mqr-replay" onClick={onPlayAgain}>↻ PLAY AGAIN</button>
    <style jsx>{`
      .mqr{background:#f5f0ff;border-radius:16px;padding:20px;color:#263244;font-family:Arial,sans-serif;box-sizing:border-box;width:100%}
      .mqr-hero{position:relative;overflow:hidden;background:linear-gradient(135deg,#7043e8,#9333ea);color:white;text-align:center;border-radius:16px;padding:24px 12px}
      .mqr-hero h1{font-size:30px;margin:8px 0;color:white}.mqr-hero p{margin:8px 0}.mqr-trophy{font-size:52px}.mqr-stars{font-size:28px}
      .mqr-confetti{position:absolute;inset:0;pointer-events:none}.mqr-confetti i{position:absolute;top:-15px;width:8px;height:12px;animation:mqr-fall 2s ease-in forwards;opacity:0}
      @keyframes mqr-fall{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(300px) rotate(420deg);opacity:0}}
      .mqr-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}.mqr-stats>div{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px;border-radius:12px;text-align:center;font-size:14px}.mqr-stats strong{font-size:26px}.mqr-stats span{font-size:26px}
      .mqr-question{background:white;border:1px solid #ddd6fe;border-radius:12px;padding:12px;margin:12px 0}.mqr-heading,.mqr-answer{display:flex;align-items:center;gap:12px;padding:14px;border-radius:8px;margin-bottom:8px;flex-wrap:wrap}.mqr-heading strong,.mqr-answer strong{flex:1;overflow-wrap:anywhere}.mqr-heading span,.mqr-answer span{font-size:14px}.mqr-answer b{font-size:20px}.mqr-answer img{width:56px;height:56px;object-fit:contain}.mqr-replay{display:block;width:100%;background:#7043e8;color:white;border:0;border-radius:10px;padding:15px;font-weight:bold;cursor:pointer;margin-top:18px}.mqr-replay:focus-visible{outline:3px solid #312e81;outline-offset:3px}
      @media(max-width:560px){.mqr{padding:10px}.mqr-stats{grid-template-columns:1fr}.mqr-answer span{width:100%}}
      @media(prefers-reduced-motion:reduce){.mqr-confetti{display:none}}
    `}</style>
  </section>;
}
