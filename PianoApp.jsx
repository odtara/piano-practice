import { useState, useEffect, useRef, useCallback } from "react";

// Load Lato font
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,300;0,400;0,700;0,900;1,300;1,400&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

const ALL_KEYS = ["C","Db","D","Eb","E","F","F#","G","Ab","A","Bb","B"];

const CHORD_DATA = {
  "maj7":  { label:"Major 7th",    short:"maj7",  color:"#c9a84c", formula:"1 – 3 – 5 – 7",    notes:{C:"C E G B",Db:"Db F Ab C",D:"D F# A C#",Eb:"Eb G Bb D",E:"E G# B D#",F:"F A C E","F#":"F# A# C# E#",G:"G B D F#",Ab:"Ab C Eb G",A:"A C# E G#",Bb:"Bb D F A",B:"B D# F# A#"}},
  "m7":    { label:"Minor 7th",    short:"m7",    color:"#5b8ccc", formula:"1 – ♭3 – 5 – ♭7",  notes:{C:"C Eb G Bb",Db:"Db E Ab B",D:"D F A C",Eb:"Eb Gb Bb Db",E:"E G B D",F:"F Ab C Eb","F#":"F# A C# E",G:"G Bb D F",Ab:"Ab B Eb Gb",A:"A C E G",Bb:"Bb Db F Ab",B:"B D F# A"}},
  "dom7":  { label:"Dominant 7th", short:"7",     color:"#cc6b5b", formula:"1 – 3 – 5 – ♭7",   notes:{C:"C E G Bb",Db:"Db F Ab B",D:"D F# A C",Eb:"Eb G Bb Db",E:"E G# B D",F:"F A C Eb","F#":"F# A# C# E",G:"G B D F",Ab:"Ab C Eb Gb",A:"A C# E G",Bb:"Bb D F Ab",B:"B D# F# A"}},
  "m7b5":  { label:"Half-dim 7th",  short:"m7♭5",  color:"#8c7acc", formula:"1 – ♭3 – ♭5 – ♭7", notes:{C:"C Eb Gb Bb",Db:"Db E G B",D:"D F Ab C",Eb:"Eb Gb A Db",E:"E G Bb D",F:"F Ab B Eb","F#":"F# A C E",G:"G Bb Db F",Ab:"Ab B D Gb",A:"A C Eb G",Bb:"Bb Db E Ab",B:"B D F A"}},
  "dim7":  { label:"Diminished 7th", short:"dim7",  color:"#b05a7a", formula:"1 – ♭3 – ♭5 – ♭♭7", notes:{C:"C Eb Gb A",Db:"Db E G Bb",D:"D F Ab B",Eb:"Eb Gb A C",E:"E G Bb Db",F:"F Ab B D","F#":"F# A C Eb",G:"G Bb Db E",Ab:"Ab B D F",A:"A C Eb Gb",Bb:"Bb Db E G",B:"B D F Ab"}},
};

const SCALES = {
  C:   {major:"C D E F G A B C",       majorFing:"1 2 3 1 2 3 4 5", majorFingLH:"5 4 3 2 1 3 2 1", minor:"C D Eb F G Ab Bb C",     minorFing:"1 2 3 1 2 3 4 5", minorFingLH:"5 4 3 2 1 3 2 1"},
  Db:  {major:"Db Eb F Gb Ab Bb C Db", majorFing:"2 3 1 2 3 1 2 3", majorFingLH:"3 2 1 4 3 2 1 3", minor:"Db Eb E Gb Ab A B Db",    minorFing:"2 3 1 2 3 4 1 2", minorFingLH:"3 2 1 4 3 2 1 3"},
  D:   {major:"D E F# G A B C# D",     majorFing:"1 2 3 1 2 3 4 5", majorFingLH:"5 4 3 2 1 3 2 1", minor:"D E F G A Bb C D",        minorFing:"1 2 3 1 2 3 4 5", minorFingLH:"5 4 3 2 1 3 2 1"},
  Eb:  {major:"Eb F G Ab Bb C D Eb",   majorFing:"3 1 2 3 4 1 2 3", majorFingLH:"3 2 1 4 3 2 1 3", minor:"Eb F Gb Ab Bb B Db Eb",   minorFing:"3 1 2 3 4 1 2 3", minorFingLH:"2 1 4 3 2 1 3 2"},
  E:   {major:"E F# G# A B C# D# E",   majorFing:"1 2 3 1 2 3 4 5", majorFingLH:"5 4 3 2 1 3 2 1", minor:"E F# G A B C D E",        minorFing:"1 2 3 1 2 3 4 5", minorFingLH:"5 4 3 2 1 3 2 1"},
  F:   {major:"F G A Bb C D E F",      majorFing:"1 2 3 4 1 2 3 4", majorFingLH:"5 4 3 2 1 3 2 1", minor:"F G Ab Bb C Db Eb F",     minorFing:"1 2 3 4 1 2 3 4", minorFingLH:"5 4 3 2 1 3 2 1"},
  "F#":{major:"F# G# A# B C# D# E# F#",majorFing:"2 3 4 1 2 3 1 2",majorFingLH:"4 3 2 1 3 2 1 4", minor:"F# G# A B C# D E F#",    minorFing:"2 3 1 2 3 4 1 2", minorFingLH:"4 3 2 1 3 2 1 4"},
  G:   {major:"G A B C D E F# G",      majorFing:"1 2 3 1 2 3 4 5", majorFingLH:"5 4 3 2 1 3 2 1", minor:"G A Bb C D Eb F G",       minorFing:"1 2 3 1 2 3 4 5", minorFingLH:"5 4 3 2 1 3 2 1"},
  Ab:  {major:"Ab Bb C Db Eb F G Ab",  majorFing:"3 4 1 2 3 1 2 3", majorFingLH:"3 2 1 4 3 2 1 3", minor:"Ab Bb B Db Eb E Gb Ab",   minorFing:"3 4 1 2 3 1 2 3", minorFingLH:"3 2 1 4 3 2 1 3"},
  A:   {major:"A B C# D E F# G# A",    majorFing:"1 2 3 1 2 3 4 5", majorFingLH:"5 4 3 2 1 3 2 1", minor:"A B C D E F G A",         minorFing:"1 2 3 1 2 3 4 5", minorFingLH:"5 4 3 2 1 3 2 1"},
  Bb:  {major:"Bb C D Eb F G A Bb",    majorFing:"4 1 2 3 1 2 3 4", majorFingLH:"3 2 1 4 3 2 1 3", minor:"Bb C Db Eb F Gb Ab Bb",   minorFing:"4 1 2 3 1 2 3 4", minorFingLH:"3 2 1 4 3 2 1 3"},
  B:   {major:"B C# D# E F# G# A# B",  majorFing:"1 2 3 1 2 3 4 5", majorFingLH:"4 3 2 1 4 3 2 1", minor:"B C# D E F# G A B",      minorFing:"1 2 3 1 2 3 4 5", minorFingLH:"4 3 2 1 4 3 2 1"},
};

const CIRCLE_KEYS = [
  {name:"C",rel:"Am"},{name:"G",rel:"Em"},{name:"D",rel:"Bm"},{name:"A",rel:"F#m"},
  {name:"E",rel:"C#m"},{name:"B",rel:"G#m"},{name:"F#",rel:"D#m"},{name:"Db",rel:"Bbm"},
  {name:"Ab",rel:"Fm"},{name:"Eb",rel:"Cm"},{name:"Bb",rel:"Gm"},{name:"F",rel:"Dm"},
];

const COLORS = ["#4a90d9","#5ba3e8","#3d7ab5","#5591cc","#6aabd4","#7abfdd","#8acfe6","#6fb5cc","#5a9dbb","#4a87aa","#3d7599","#4e8ab0"];

const BLOCKS = [
  {id:"warmup",label:"Warm-up & Technique",duration:10,icon:"🎹"},
  {id:"chords",label:"Chords & Inversions",duration:15,icon:"🎵"},
  {id:"sight",label:"Sight Reading",duration:10,icon:"📄"},
  {id:"theory",label:"Music Theory",duration:10,icon:"📚"},
  {id:"song",label:"Song Application",duration:20,icon:"🎶"},
];

function today() { return new Date().toISOString().slice(0,10); }

function dayKey() {
  const d = new Date();
  const dayOfYear = Math.floor((d - new Date(d.getFullYear(),0,0))/86400000);
  return ALL_KEYS[dayOfYear % ALL_KEYS.length];
}

function fmt(secs) {
  return `${Math.floor(secs/60).toString().padStart(2,"0")}:${(secs%60).toString().padStart(2,"0")}`;
}

function invertNotes(notesStr, inv) {
  if (!notesStr || notesStr === "—") return notesStr;
  const arr = notesStr.split(" ");
  if (arr.length < 4) return notesStr;
  const rotated = [...arr.slice(inv), ...arr.slice(0, inv)];
  return rotated.join(" ");
}

const INV_LABELS = ["Root", "1st", "2nd", "3rd"];
const INV_COLORS = ["#c9a84c", "#5b8ccc", "#8c7acc", "#cc6b5b"];

function calcStreak(sessions) {
  if (!sessions.length) return 0;
  const days = [...new Set(sessions.map(s=>s.date))].sort().reverse();
  let count=0, cur=new Date();
  for (const d of days) {
    if (Math.round((cur-new Date(d))/86400000)>1) break;
    count++; cur=new Date(d);
  }
  return count;
}

async function loadSessions() {
  try { const r=await window.storage.get("piano_sessions"); return r?JSON.parse(r.value):[]; } catch { return []; }
}
async function saveSessions(s) {
  try { await window.storage.set("piano_sessions",JSON.stringify(s)); } catch {}
}

// ── Circle ────────────────────────────────────────────────────────────────────

function CircleOfFifths({ onKeySelect, selectedKey, highlightKey }) {
  const CX=160,CY=160,OR=148,MR=100,IR=62;
  const N=12,ANG=(2*Math.PI)/N;
  const p2xy=(r,a)=>[CX+r*Math.cos(a),CY+r*Math.sin(a)];
  const arc=(r1,r2,sa,ea)=>{
    const[ax,ay]=p2xy(r2,sa),[bx,by]=p2xy(r2,ea),[cx2,cy2]=p2xy(r1,ea),[dx,dy]=p2xy(r1,sa);
    return `M${ax},${ay}A${r2},${r2},0,0,1,${bx},${by}L${cx2},${cy2}A${r1},${r1},0,0,0,${dx},${dy}Z`;
  };
  return (
    <svg width="320" height="320" viewBox="0 0 320 320" style={{maxWidth:"100%"}}>
      <circle cx={CX} cy={CY} r={OR+5} fill="#0e1829" stroke="#1e3a5f" strokeWidth="1"/>
      {CIRCLE_KEYS.map((k,i)=>{
        const sa=i*ANG-Math.PI/2-ANG/2,ea=sa+ANG,ma=sa+ANG/2;
        const sel=selectedKey===k.name;
        const isToday=highlightKey===k.name;
        const[lx,ly]=p2xy((MR+8+OR)/2,ma),[lx2,ly2]=p2xy((IR+MR-8)/2,ma);
        return (
          <g key={i}>
            <path d={arc(MR+8,OR,sa,ea)}
              fill={sel?"#fff":isToday?COLORS[i]+"dd":COLORS[i]}
              stroke={isToday?"#c9a84c":"#0e1829"} strokeWidth={isToday?2.5:2}
              style={{cursor:"pointer"}} onPointerDown={()=>onKeySelect(k.name)}/>
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central"
              fill={sel?"#1a1a2e":"#fff"} fontSize="13" fontWeight="bold" fontFamily="Lato"
              style={{pointerEvents:"none",userSelect:"none"}}>{k.name}</text>
            <path d={arc(IR,MR-8,sa,ea)} fill={COLORS[i]+"33"} stroke="#0e1829" strokeWidth="1.5"
              style={{cursor:"pointer"}} onPointerDown={()=>onKeySelect(k.name)}/>
            <text x={lx2} y={ly2} textAnchor="middle" dominantBaseline="central"
              fill="#aaa" fontSize="10" fontFamily="Lato"
              style={{pointerEvents:"none",userSelect:"none"}}>{k.rel}</text>
          </g>
        );
      })}
      <circle cx={CX} cy={CY} r={IR-5} fill="#0e1829" stroke="#1e3a5f" strokeWidth="1"/>
      <text x={CX} y={CY-6} textAnchor="middle" fill="#c9a84c" fontSize="12" fontWeight="bold" fontFamily="Lato" style={{pointerEvents:"none"}}>Tap a</text>
      <text x={CX} y={CY+10} textAnchor="middle" fill="#c9a84c" fontSize="12" fontWeight="bold" fontFamily="Lato" style={{pointerEvents:"none"}}>key</text>
    </svg>
  );
}

// ── Today Tab ─────────────────────────────────────────────────────────────────

function TodayTab() {
  const key = dayKey();
  const scale = SCALES[key];
  const todayChords = ["maj7","dom7","m7","m7b5","dim7"];
  const [checked, setChecked] = useState({});
  const [hand, setHand] = useState("RH");
  const [scaleType, setScaleType] = useState("major");
  const [selChord, setSelChord] = useState("maj7");

  const toggleCheck = (k) => setChecked(prev => ({...prev, [k]: !prev[k]}));

  const chordName = (type) => type==="dom7"?`${key}7`:type==="m7"?`${key}m7`:type==="m7b5"?`${key}m7♭5`:type==="dim7"?`${key}dim7`:`${key}maj7`;

  return (
    <div style={{padding:"20px 16px",display:"flex",flexDirection:"column",gap:"20px"}}>
      {/* Header */}
      <div style={{background:"linear-gradient(135deg,#1e2d1a 0%,#0e1829 100%)",border:"2px solid #c9a84c44",borderRadius:"16px",padding:"16px 18px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div>
          <div style={{color:"#666",fontSize:"11px",fontFamily:"Lato",textTransform:"uppercase",letterSpacing:"2px",marginBottom:"4px"}}>Today's Focus Key</div>
          <div style={{color:"#555",fontSize:"12px",fontFamily:"Lato"}}>
            {new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}
          </div>
        </div>
        <div style={{color:"#c9a84c",fontSize:"48px",fontWeight:"900",fontFamily:"Lato",lineHeight:1}}>{key}</div>
      </div>

      {/* Chords section */}
      <div>
        <div style={{color:"#888",fontSize:"12px",fontFamily:"Lato",textTransform:"uppercase",letterSpacing:"1px",marginBottom:"12px"}}>Chords to practise</div>

        {/* Chord selector tabs */}
        <div style={{display:"flex",gap:"6px",marginBottom:"16px",overflowX:"auto",paddingBottom:"2px"}}>
          {todayChords.map(type=>{
            const cd=CHORD_DATA[type];
            const allDone=INV_LABELS.every((_,i)=>checked[`${type}_${i}`]);
            const isSel=selChord===type;
            return (
              <button key={type} onPointerDown={()=>setSelChord(type)}
                style={{flexShrink:0,padding:"10px 16px",borderRadius:"12px",
                  border:`2px solid ${isSel?cd.color:allDone?"#3a6a3a":"#1e3a5f"}`,
                  background:isSel?cd.color+"28":allDone?"#1a2a1a":"#0e1829",
                  color:isSel?cd.color:allDone?"#4a8a4a":"#555",
                  fontFamily:"Lato",fontSize:"15px",fontWeight:isSel?"bold":"normal",cursor:"pointer",
                  transition:"all 0.15s",
                  boxShadow:isSel?`0 0 12px ${cd.color}33`:"none"}}>
                {chordName(type)}{allDone?" ✓":""}
              </button>
            );
          })}
        </div>

        {/* Inversions for selected chord */}
        {(()=>{
          const cd = CHORD_DATA[selChord];
          const rawNotes = cd.notes[key]||"—";
          const allDegrees = cd.formula.split(" – ");
          return (
            <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
              {INV_LABELS.map((label,i)=>{
                const notes=invertNotes(rawNotes,i);
                const noteArr=notes.split(" ");
                const degrees=[...allDegrees.slice(i),...allDegrees.slice(0,i)];
                const ck=`${selChord}_${i}`;
                const done=!!checked[ck];
                const ic=INV_COLORS[i];
                return (
                  <div key={i} style={{
                    background:done?"#0c1a0c":`linear-gradient(135deg, ${ic}0a 0%, #0e1829 100%)`,
                    border:`1px solid ${done?"#2a4a2a":ic+"44"}`,
                    borderRadius:"12px",padding:"10px 14px",
                    transition:"all 0.2s",
                    boxShadow:done?"none":`inset 0 1px 0 ${ic}22`}}>
                    {/* Row header */}
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:"6px"}}>
                        <div style={{width:"22px",height:"22px",borderRadius:"6px",
                          background:done?"#1e3a1e":ic+"22",
                          border:`1px solid ${done?"#3a6a3a":ic+"55"}`,
                          display:"flex",alignItems:"center",justifyContent:"center"}}>
                          <span style={{color:done?"#4a8a4a":ic,fontFamily:"Lato",fontWeight:"bold",fontSize:"9px"}}>{i===0?"R":i}</span>
                        </div>
                        <span style={{color:done?"#4a7a4a":ic,fontFamily:"Lato",fontSize:"13px",fontWeight:"bold",
                          textDecoration:done?"line-through":"none",opacity:done?0.7:1}}>
                          {label} {i===0?"Position":"Inversion"}
                        </span>
                      </div>
                      <div onPointerDown={()=>toggleCheck(ck)}
                        style={{width:"26px",height:"26px",borderRadius:"7px",
                          border:`2px solid ${done?"#4a8a4a":ic+"55"}`,
                          background:done?"#1e3a1e":"transparent",
                          display:"flex",alignItems:"center",justifyContent:"center",
                          cursor:"pointer",transition:"all 0.2s",
                          boxShadow:done?`0 0 8px #3a6a3a66`:"none"}}>
                        {done&&<span style={{color:"#6abf6a",fontSize:"15px",lineHeight:1}}>✓</span>}
                      </div>
                    </div>
                    {/* Note tiles */}
                    <div style={{display:"flex",gap:"6px"}}>
                      {noteArr.map((n,ni)=>(
                        <div key={ni} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:"3px"}}>
                          <div style={{
                            width:"100%",padding:"6px 4px",
                            background:done?"#1a2a1a":ic+"1a",
                            border:`1px solid ${done?"#2a4a2a":ic+"55"}`,
                            borderRadius:"8px",
                            textAlign:"center",
                            boxShadow:done?"none":`0 2px 6px ${ic}1a`}}>
                            <div style={{color:done?"#4a7a4a":ic,fontSize:"14px",fontFamily:"Lato",fontWeight:"bold"}}>{n}</div>
                          </div>
                          <div style={{color:done?"#2a4a2a":"#555",fontSize:"10px",fontFamily:"Lato",letterSpacing:"0.5px"}}>{degrees[ni]}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* Scale section */}
      <div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"12px"}}>
          <div style={{color:"#888",fontSize:"12px",fontFamily:"Lato",textTransform:"uppercase",letterSpacing:"1px"}}>Scale to practise</div>
        </div>

        <div style={{display:"flex",background:"#0e1829",border:"1px solid #1e3a5f",borderRadius:"10px",overflow:"hidden",marginBottom:"12px"}}>
          {[{id:"major",label:`${key} Major`,color:"#c9a84c"},{id:"minor",label:`${key} Minor`,color:"#5b8ccc"}].map(opt=>(
            <button key={opt.id} onPointerDown={()=>setScaleType(opt.id)}
              style={{flex:1,padding:"10px",background:scaleType===opt.id?opt.color+"22":"transparent",border:"none",
                color:scaleType===opt.id?opt.color:"#555",fontFamily:"Lato",fontSize:"14px",
                fontWeight:scaleType===opt.id?"bold":"normal",cursor:"pointer",transition:"all 0.15s"}}>
              {opt.label}
            </button>
          ))}
        </div>

        {(()=>{
          const isMajor=scaleType==="major";
          const color=isMajor?"#c9a84c":"#5b8ccc";
          const notes=isMajor?scale?.major:scale?.minor;
          const fing=hand==="RH"?(isMajor?scale?.majorFing:scale?.minorFing):(isMajor?scale?.majorFingLH:scale?.minorFingLH);
          const scaleKey=`${scaleType}_${hand}`;
          const scaleDone=!!checked[scaleKey];
          return (
            <div style={{background:"#0e1829",border:`1px solid ${scaleDone?"#3a6a3a":color+"44"}`,borderRadius:"14px",padding:"16px 18px",opacity:scaleDone?0.7:1,transition:"all 0.2s"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px"}}>
                <div style={{color:scaleDone?"#4a8a4a":color,fontSize:"15px",fontFamily:"Lato",fontWeight:"bold",
                  textDecoration:scaleDone?"line-through":"none"}}>
                  {key} {isMajor?"Major":"Natural Minor"} Scale
                </div>
                <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
                  <div style={{display:"flex",background:"#0a1220",border:"1px solid #1e3a5f",borderRadius:"8px",overflow:"hidden"}}>
                    {["RH","LH"].map(h=>(
                      <button key={h} onPointerDown={()=>setHand(h)}
                        style={{padding:"5px 12px",background:hand===h?color+"22":"transparent",border:"none",
                          color:hand===h?color:"#555",fontFamily:"Lato",fontSize:"12px",
                          fontWeight:hand===h?"bold":"normal",cursor:"pointer",transition:"all 0.15s"}}>
                        {h}
                      </button>
                    ))}
                  </div>
                  <div onPointerDown={()=>toggleCheck(scaleKey)}
                    style={{width:"32px",height:"32px",borderRadius:"8px",border:`2px solid ${scaleDone?"#4a8a4a":color+"66"}`,
                      background:scaleDone?"#1e3a1e":"transparent",display:"flex",alignItems:"center",justifyContent:"center",
                      cursor:"pointer",flexShrink:0,transition:"all 0.2s"}}>
                    {scaleDone&&<span style={{color:"#6abf6a",fontSize:"18px",lineHeight:1}}>✓</span>}
                  </div>
                </div>
              </div>
              <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
                {notes?.split(" ").map((n,i)=>{
                  const finger=fing?.split(" ")[i];
                  const isThumb=finger==="1";
                  return (
                    <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"4px"}}>
                      <div style={{background:color+"18",border:`1px solid ${color}${isThumb?"99":"44"}`,borderRadius:"8px",
                        padding:"7px 10px",color:color,fontSize:"15px",fontFamily:"Lato",fontWeight:"bold",
                        minWidth:"34px",textAlign:"center",boxShadow:isThumb?`0 0 6px ${color}44`:"none"}}>{n}</div>
                      <div style={{color:isThumb?color:"#555",fontSize:"12px",fontFamily:"Lato",
                        fontWeight:isThumb?"bold":"normal"}}>{finger}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// ── Chords Tab ────────────────────────────────────────────────────────────────

function ChordsTab() {
  const [selKey,setSelKey]=useState("C");
  const [selType,setSelType]=useState("maj7");
  const [selInv,setSelInv]=useState(0);
  const chord=CHORD_DATA[selType];
  const notes=invertNotes(chord.notes[selKey]||"—", selInv);
  const todayK=dayKey();

  return (
    <div style={{padding:"20px 16px",display:"flex",flexDirection:"column",gap:"20px"}}>
      <div style={{display:"flex",justifyContent:"center"}}>
        <CircleOfFifths onKeySelect={setSelKey} selectedKey={selKey} highlightKey={todayK}/>
      </div>
      {todayK && selKey!==todayK && (
        <button onPointerDown={()=>setSelKey(todayK)}
          style={{padding:"10px",borderRadius:"10px",background:"#c9a84c22",border:"1px solid #c9a84c88",
            color:"#c9a84c",fontFamily:"Lato",fontSize:"13px",cursor:"pointer"}}>
          ⭐ Jump to today's key: {todayK}
        </button>
      )}

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"10px"}}>
        {Object.entries(CHORD_DATA).map(([type,data])=>(
          <button key={type} onPointerDown={()=>setSelType(type)}
            style={{padding:"12px",borderRadius:"12px",border:`2px solid ${selType===type?data.color:"#1e3a5f"}`,
              background:selType===type?data.color+"22":"#0e1829",
              color:selType===type?data.color:"#888",
              fontFamily:"Lato",fontSize:"14px",cursor:"pointer",fontWeight:selType===type?"bold":"normal"}}>
            {data.label}
          </button>
        ))}
      </div>

      <div style={{background:"#0e1829",border:`2px solid ${chord.color}44`,borderRadius:"16px",padding:"20px",textAlign:"center"}}>
        <div style={{color:"#888",fontSize:"13px",fontFamily:"Lato",marginBottom:"6px"}}>{chord.label}</div>
        <div style={{color:chord.color,fontSize:"32px",fontWeight:"bold",fontFamily:"Lato",marginBottom:"8px"}}>
          {selKey}{selType==="m7"?"m7":selType==="dom7"?"7":selType==="m7b5"?"m7♭5":selType==="dim7"?"dim7":"maj7"}
        </div>
        {/* Inversion toggle */}
        <div style={{display:"flex",background:"#0a1220",border:"1px solid #1e3a5f",borderRadius:"8px",overflow:"hidden",marginBottom:"12px"}}>
          {INV_LABELS.map((label,i)=>(
            <button key={i} onPointerDown={()=>setSelInv(i)}
              style={{flex:1,padding:"7px 4px",background:selInv===i?chord.color+"22":"transparent",border:"none",
                color:selInv===i?chord.color:"#555",fontFamily:"Lato",fontSize:"12px",
                fontWeight:selInv===i?"bold":"normal",cursor:"pointer",transition:"all 0.15s",
                borderRight:i<3?"1px solid #1e3a5f":"none"}}>
              {label}
            </button>
          ))}
        </div>
        <div style={{color:"#e0d4b0",fontSize:"22px",fontFamily:"Lato",letterSpacing:"2px"}}>{notes}</div>
        <div style={{color:"#555",fontSize:"12px",marginTop:"10px",fontFamily:"Lato"}}>{chord.formula}</div>
      </div>

      <div>
        <div style={{color:"#555",fontSize:"12px",fontFamily:"Lato",marginBottom:"10px",textTransform:"uppercase",letterSpacing:"1px"}}>All keys — {chord.label}</div>
        <div style={{display:"flex",flexDirection:"column",gap:"6px"}}>
          {ALL_KEYS.map(k=>(
            <div key={k} onPointerDown={()=>setSelKey(k)}
              style={{display:"flex",justifyContent:"space-between",alignItems:"center",
                padding:"10px 14px",borderRadius:"10px",
                background:selKey===k?chord.color+"22":"#0e1829",
                border:`1px solid ${selKey===k?chord.color+"88":k===todayK?"#c9a84c44":"#1e3a5f"}`,cursor:"pointer"}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
                <span style={{color:selKey===k?chord.color:"#888",fontFamily:"Lato",fontWeight:"bold",fontSize:"15px",minWidth:"30px"}}>{k}</span>
                {k===todayK&&<span style={{fontSize:"11px",color:"#c9a84c",fontFamily:"Lato"}}>today</span>}
              </div>
              <span style={{color:selKey===k?"#e0d4b0":"#555",fontFamily:"Lato",fontSize:"14px"}}>{invertNotes(chord.notes[k]||"—", selInv)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Timer Tab ─────────────────────────────────────────────────────────────────

function TimerTab({ onSessionComplete }) {
  const [state,setState]=useState("idle");
  const [elapsed,setElapsed]=useState(0);
  const [blockIdx,setBlockIdx]=useState(0);
  const [blockElapsed,setBlockElapsed]=useState(0);
  const [completedBlocks,setCompletedBlocks]=useState([]);
  const [note,setNote]=useState("");
  const intervalRef=useRef(null);
  const startRef=useRef(null);
  const baseElapsedRef=useRef(0);
  const baseBlockRef=useRef(0);

  const tick=useCallback(()=>{
    const now=Date.now();
    setElapsed(baseElapsedRef.current+Math.floor((now-startRef.current)/1000));
    setBlockElapsed(baseBlockRef.current+Math.floor((now-startRef.current)/1000));
  },[]);

  const start=()=>{startRef.current=Date.now();intervalRef.current=setInterval(tick,500);setState("running");};
  const pause=()=>{clearInterval(intervalRef.current);baseElapsedRef.current=elapsed;baseBlockRef.current=blockElapsed;setState("paused");};
  const resume=()=>{startRef.current=Date.now();intervalRef.current=setInterval(tick,500);setState("running");};

  const nextBlock=()=>{
    clearInterval(intervalRef.current);
    const nc=[...completedBlocks,BLOCKS[blockIdx].id];
    setCompletedBlocks(nc);
    if(blockIdx<BLOCKS.length-1){
      setBlockIdx(blockIdx+1);setBlockElapsed(0);baseBlockRef.current=0;
      startRef.current=Date.now();intervalRef.current=setInterval(tick,500);
    } else setState("done");
  };

  const finish=()=>{
    clearInterval(intervalRef.current);
    onSessionComplete({date:today(),duration:elapsed,blocks:completedBlocks,note});
    setState("idle");setElapsed(0);setBlockIdx(0);setBlockElapsed(0);
    setCompletedBlocks([]);setNote("");baseElapsedRef.current=0;baseBlockRef.current=0;
  };

  useEffect(()=>()=>clearInterval(intervalRef.current),[]);

  const block=BLOCKS[blockIdx];
  const blockTarget=block.duration*60;
  const blockProgress=Math.min(blockElapsed/blockTarget,1);
  const totalTarget=BLOCKS.reduce((a,b)=>a+b.duration,0)*60;
  const totalProgress=Math.min(elapsed/totalTarget,1);
  const circ=2*Math.PI*70;

  if(state==="done") return (
    <div style={{padding:"30px 20px",display:"flex",flexDirection:"column",alignItems:"center",gap:"20px"}}>
      <div style={{fontSize:"60px"}}>🎉</div>
      <div style={{color:"#c9a84c",fontSize:"26px",fontFamily:"Lato",fontWeight:"bold"}}>Session Complete!</div>
      <div style={{color:"#888",fontFamily:"Lato"}}>Total time: {fmt(elapsed)}</div>
      <div style={{width:"100%",background:"#0e1829",borderRadius:"14px",padding:"16px",border:"1px solid #1e3a5f"}}>
        {BLOCKS.map(b=>(
          <div key={b.id} style={{display:"flex",alignItems:"center",gap:"10px",padding:"8px 0",borderBottom:"1px solid #1e3a5f"}}>
            <span style={{fontSize:"18px"}}>{completedBlocks.includes(b.id)?"✅":"⬜"}</span>
            <span style={{color:completedBlocks.includes(b.id)?"#e0d4b0":"#555",fontFamily:"Lato",fontSize:"14px"}}>{b.label}</span>
          </div>
        ))}
      </div>
      <textarea value={note} onChange={e=>setNote(e.target.value)}
        placeholder="Add a note about today's practice... (optional)"
        style={{width:"100%",minHeight:"80px",background:"#0e1829",border:"1px solid #1e3a5f",borderRadius:"12px",
          color:"#e0d4b0",fontFamily:"Lato",fontSize:"14px",padding:"12px",resize:"none",boxSizing:"border-box"}}/>
      <button onPointerDown={finish}
        style={{width:"100%",padding:"16px",borderRadius:"14px",background:"#c9a84c",border:"none",
          color:"#0e1829",fontSize:"18px",fontWeight:"bold",fontFamily:"Lato",cursor:"pointer"}}>
        Save Session
      </button>
    </div>
  );

  return (
    <div style={{padding:"24px 20px",display:"flex",flexDirection:"column",alignItems:"center",gap:"24px"}}>
      <div style={{width:"100%",display:"flex",flexDirection:"column",gap:"8px"}}>
        {BLOCKS.map((b,i)=>(
          <div key={b.id} style={{display:"flex",alignItems:"center",gap:"12px",padding:"12px 16px",borderRadius:"12px",
            background:i===blockIdx&&state!=="idle"?"#c9a84c22":"#0e1829",
            border:`1px solid ${i===blockIdx&&state!=="idle"?"#c9a84c88":completedBlocks.includes(b.id)?"#2a4a2a":"#1e3a5f"}`}}>
            <span style={{fontSize:"20px"}}>{completedBlocks.includes(b.id)?"✅":b.icon}</span>
            <div style={{flex:1}}>
              <div style={{color:i===blockIdx&&state!=="idle"?"#c9a84c":completedBlocks.includes(b.id)?"#4a7a4a":"#888",
                fontFamily:"Lato",fontSize:"14px",fontWeight:i===blockIdx?"600":"normal"}}>{b.label}</div>
            </div>
            <span style={{color:"#555",fontSize:"13px",fontFamily:"Lato"}}>{b.duration}m</span>
          </div>
        ))}
      </div>

      {state!=="idle"&&(
        <div style={{position:"relative",width:"180px",height:"180px"}}>
          <svg width="180" height="180" style={{transform:"rotate(-90deg)"}}>
            <circle cx="90" cy="90" r="70" fill="none" stroke="#1e3a5f" strokeWidth="10"/>
            <circle cx="90" cy="90" r="70" fill="none" stroke="#c9a84c" strokeWidth="10"
              strokeDasharray={circ} strokeDashoffset={circ*(1-blockProgress)} strokeLinecap="round"
              style={{transition:"stroke-dashoffset 0.5s"}}/>
          </svg>
          <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",textAlign:"center"}}>
            <div style={{color:"#c9a84c",fontSize:"28px",fontWeight:"bold",fontFamily:"Lato"}}>{fmt(blockElapsed)}</div>
            <div style={{color:"#555",fontSize:"12px",fontFamily:"Lato"}}>{fmt(blockTarget)} target</div>
          </div>
        </div>
      )}

      {state!=="idle"&&(
        <div style={{width:"100%"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}>
            <span style={{color:"#555",fontSize:"12px",fontFamily:"Lato"}}>Total: {fmt(elapsed)}</span>
            <span style={{color:"#555",fontSize:"12px",fontFamily:"Lato"}}>{Math.round(totalProgress*100)}%</span>
          </div>
          <div style={{height:"4px",background:"#1e3a5f",borderRadius:"2px"}}>
            <div style={{height:"100%",background:"#c9a84c",borderRadius:"2px",width:`${totalProgress*100}%`,transition:"width 1s"}}/>
          </div>
        </div>
      )}

      <div style={{display:"flex",gap:"12px",width:"100%"}}>
        {state==="idle"&&(
          <button onPointerDown={start} style={{flex:1,padding:"18px",borderRadius:"16px",background:"#c9a84c",
            border:"none",color:"#0e1829",fontSize:"20px",fontWeight:"bold",fontFamily:"Lato",cursor:"pointer"}}>
            Start Session
          </button>
        )}
        {state==="running"&&(<>
          <button onPointerDown={pause} style={{flex:1,padding:"16px",borderRadius:"14px",background:"#1e3a5f",
            border:"1px solid #2e4a6f",color:"#a8c4e0",fontSize:"16px",fontFamily:"Lato",cursor:"pointer"}}>Pause</button>
          <button onPointerDown={nextBlock} style={{flex:2,padding:"16px",borderRadius:"14px",background:"#c9a84c22",
            border:"2px solid #c9a84c",color:"#c9a84c",fontSize:"16px",fontFamily:"Lato",cursor:"pointer",fontWeight:"bold"}}>
            {blockIdx<BLOCKS.length-1?"Next Block →":"Finish ✓"}
          </button>
        </>)}
        {state==="paused"&&(<>
          <button onPointerDown={resume} style={{flex:1,padding:"16px",borderRadius:"14px",background:"#c9a84c",
            border:"none",color:"#0e1829",fontSize:"16px",fontFamily:"Lato",cursor:"pointer",fontWeight:"bold"}}>Resume</button>
          <button onPointerDown={nextBlock} style={{flex:1,padding:"16px",borderRadius:"14px",background:"#1e3a5f",
            border:"1px solid #2e4a6f",color:"#a8c4e0",fontSize:"16px",fontFamily:"Lato",cursor:"pointer"}}>
            {blockIdx<BLOCKS.length-1?"Next →":"Finish ✓"}
          </button>
        </>)}
      </div>
    </div>
  );
}

// ── Progress Tab ──────────────────────────────────────────────────────────────

function ProgressTab({ sessions }) {
  const s=calcStreak(sessions);
  const todaySess=sessions.filter(x=>x.date===today());
  const totalMins=Math.round(sessions.reduce((a,b)=>a+b.duration,0)/60);
  const last7=[...Array(7)].map((_,i)=>{
    const d=new Date();d.setDate(d.getDate()-i);
    const ds=d.toISOString().slice(0,10);
    const sess=sessions.filter(s=>s.date===ds);
    return{date:ds,mins:Math.round(sess.reduce((a,b)=>a+b.duration,0)/60),label:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()]};
  }).reverse();
  const maxMins=Math.max(...last7.map(d=>d.mins),30);

  return (
    <div style={{padding:"20px 16px",display:"flex",flexDirection:"column",gap:"20px"}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"10px"}}>
        {[{label:"Streak",value:s?`${s}🔥`:"0"},{label:"Sessions",value:sessions.length},{label:"Minutes",value:totalMins}].map(stat=>(
          <div key={stat.label} style={{background:"#0e1829",border:"1px solid #1e3a5f",borderRadius:"14px",padding:"16px",textAlign:"center"}}>
            <div style={{color:"#c9a84c",fontSize:"24px",fontWeight:"bold",fontFamily:"Lato"}}>{stat.value}</div>
            <div style={{color:"#555",fontSize:"11px",fontFamily:"Lato",marginTop:"2px"}}>{stat.label}</div>
          </div>
        ))}
      </div>

      {todaySess.length>0&&(
        <div style={{background:"#0e2a0e",border:"1px solid #2a5a2a",borderRadius:"14px",padding:"14px 16px",display:"flex",alignItems:"center",gap:"12px"}}>
          <span style={{fontSize:"24px"}}>✅</span>
          <div>
            <div style={{color:"#6abf6a",fontFamily:"Lato",fontSize:"15px",fontWeight:"bold"}}>Practised today!</div>
            <div style={{color:"#4a8a4a",fontSize:"12px",fontFamily:"Lato"}}>{Math.round(todaySess.reduce((a,b)=>a+b.duration,0)/60)} mins · {todaySess.length} session{todaySess.length>1?"s":""}</div>
          </div>
        </div>
      )}

      <div style={{background:"#0e1829",border:"1px solid #1e3a5f",borderRadius:"14px",padding:"16px"}}>
        <div style={{color:"#888",fontSize:"12px",fontFamily:"Lato",marginBottom:"14px",textTransform:"uppercase",letterSpacing:"1px"}}>Last 7 days</div>
        <div style={{display:"flex",alignItems:"flex-end",gap:"6px",height:"80px"}}>
          {last7.map(d=>(
            <div key={d.date} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:"4px",height:"100%",justifyContent:"flex-end"}}>
              <div style={{width:"100%",background:d.mins>0?"#c9a84c":"#1e3a5f",borderRadius:"4px 4px 0 0",
                height:`${Math.max((d.mins/maxMins)*100,d.mins>0?8:4)}%`,transition:"height 0.3s"}}/>
              <div style={{color:"#555",fontSize:"10px",fontFamily:"Lato"}}>{d.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div style={{color:"#888",fontSize:"12px",fontFamily:"Lato",marginBottom:"10px",textTransform:"uppercase",letterSpacing:"1px"}}>Recent sessions</div>
        {sessions.length===0?(
          <div style={{color:"#333",textAlign:"center",padding:"30px",fontFamily:"Lato",fontSize:"15px"}}>No sessions yet — start practising! 🎹</div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
            {[...sessions].reverse().slice(0,10).map((s,i)=>(
              <div key={i} style={{background:"#0e1829",border:"1px solid #1e3a5f",borderRadius:"12px",padding:"14px 16px"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:s.note?"6px":"0"}}>
                  <span style={{color:"#e0d4b0",fontFamily:"Lato",fontSize:"14px"}}>{s.date}</span>
                  <span style={{color:"#c9a84c",fontFamily:"Lato",fontSize:"14px"}}>{Math.round(s.duration/60)} mins</span>
                </div>
                {s.note&&<div style={{color:"#666",fontSize:"13px",fontFamily:"Lato",fontStyle:"italic"}}>"{s.note}"</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── ii–V–I Tab ────────────────────────────────────────────────────────────────

function VoiceTab() {
  const key = dayKey();

  const II_V_I_KEYS = {
    C:{"ii":"D","V":"G"}, Db:{"ii":"Eb","V":"Ab"}, D:{"ii":"E","V":"A"},
    Eb:{"ii":"F","V":"Bb"}, E:{"ii":"F#","V":"B"}, F:{"ii":"G","V":"C"},
    "F#":{"ii":"Ab","V":"Db"}, G:{"ii":"A","V":"D"}, Ab:{"ii":"Bb","V":"Eb"},
    A:{"ii":"B","V":"E"}, Bb:{"ii":"C","V":"F"}, B:{"ii":"Db","V":"F#"},
  };

  const NOTE_SEMI = {C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11};

  const {ii:iiKey, V:vKey} = II_V_I_KEYS[key] || {};

  function getInversions(notesStr) {
    const arr = notesStr.split(" ");
    return [0,1,2,3].map(i => [...arr.slice(i), ...arr.slice(0,i)]);
  }

  function semi(n) { return NOTE_SEMI[n] ?? 0; }

  function bestInv(prevArr, nextInvs) {
    let best=0, bestDist=Infinity;
    nextInvs.forEach((inv,i) => {
      const dist = inv.reduce((sum,n,j) => {
        const d = Math.abs(semi(n) - semi(prevArr[j]));
        return sum + Math.min(d, 12-d);
      }, 0);
      if (dist < bestDist) { bestDist=dist; best=i; }
    });
    return best;
  }

  function movement(from, to) {
    return to.map((n,i) => {
      let diff = semi(n) - semi(from[i]);
      while (diff > 6) diff -= 12;
      while (diff < -6) diff += 12;
      return diff;
    });
  }

  const iiRaw = CHORD_DATA.m7.notes[iiKey] || "";
  const vRaw  = CHORD_DATA.dom7.notes[vKey] || "";
  const iRaw  = CHORD_DATA.maj7.notes[key]  || "";

  const iiArr = iiRaw.split(" ");
  const vInvs = getInversions(vRaw);
  const vInvIdx = bestInv(iiArr, vInvs);
  const vArr = vInvs[vInvIdx];
  const iInvs = getInversions(iRaw);
  const iInvIdx = bestInv(vArr, iInvs);
  const iArr = iInvs[iInvIdx];

  const iiToV = movement(iiArr, vArr);
  const vToI  = movement(vArr, iArr);

  const chords = [
    { label:"ii", name:`${iiKey}m7`,   arr:iiArr, inv:0,       cd:CHORD_DATA.m7,   color:"#5b8ccc" },
    { label:"V",  name:`${vKey}7`,     arr:vArr,  inv:vInvIdx, cd:CHORD_DATA.dom7, color:"#cc6b5b" },
    { label:"I",  name:`${key}maj7`,   arr:iArr,  inv:iInvIdx, cd:CHORD_DATA.maj7, color:"#c9a84c" },
  ];
  const movements = [iiToV, vToI];

  return (
    <div style={{padding:"20px 16px", display:"flex", flexDirection:"column", gap:"20px"}}>

      <div style={{background:"linear-gradient(135deg,#1e2d1a 0%,#0e1829 100%)", border:"2px solid #c9a84c44", borderRadius:"16px", padding:"16px 18px"}}>
        <div style={{color:"#c9a84c", fontSize:"13px", fontFamily:"Lato", fontWeight:"700", textTransform:"uppercase", letterSpacing:"1px", marginBottom:"6px"}}>ii – V – I in {key}</div>
        <div style={{color:"#888", fontSize:"13px", fontFamily:"Lato", lineHeight:"1.7"}}>
          The most important chord progression in jazz. Each chord is voiced for the smoothest possible finger movement — the numbers between chords show how many semitones each voice travels.
        </div>
      </div>

      {chords.map((chord, ci) => {
        const allDegrees = chord.cd.formula.split(" – ");
        const degrees = [...allDegrees.slice(chord.inv), ...allDegrees.slice(0, chord.inv)];
        const mov = ci > 0 ? movements[ci-1] : null;
        return (
          <div key={chord.label}>
            {/* Movement row between chords */}
            {mov && (
              <div style={{display:"flex", alignItems:"center", gap:"8px", padding:"0 4px", marginBottom:"8px"}}>
                <div style={{width:"32px", flexShrink:0}} />
                <div style={{flex:1, display:"flex", gap:"8px"}}>
                  {mov.map((m,mi) => (
                    <div key={mi} style={{flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:"2px"}}>
                      <div style={{width:"1px", height:"12px", background:"#1e3a5f"}} />
                      <div style={{
                        padding:"2px 6px", borderRadius:"6px",
                        background: m===0?"#0e2a0e": Math.abs(m)<=1?"#1a2a0e":"#0e1829",
                        border:`1px solid ${m===0?"#2a5a2a": Math.abs(m)<=1?"#3a5a1e":"#2e3a5f"}`}}>
                        <span style={{
                          color: m===0?"#4abf4a": Math.abs(m)<=1?"#a0bf4a":"#6a8aaa",
                          fontSize:"11px", fontFamily:"Lato", fontWeight:"700"}}>
                          {m===0?"●":m>0?`↑${m}`:m===0?"●":`↓${Math.abs(m)}`}
                        </span>
                      </div>
                      <div style={{width:"1px", height:"12px", background:"#1e3a5f"}} />
                    </div>
                  ))}
                </div>
                <div style={{width:"8px", flexShrink:0}} />
              </div>
            )}

            {/* Chord card */}
            <div style={{
              background:`linear-gradient(135deg, ${chord.color}0a 0%, #0e1829 100%)`,
              border:`1px solid ${chord.color}44`,
              borderRadius:"12px", padding:"10px 14px",
              boxShadow:`inset 0 1px 0 ${chord.color}22`}}>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"8px"}}>
                <div style={{display:"flex", alignItems:"center", gap:"8px"}}>
                  <div style={{width:"24px", height:"24px", borderRadius:"6px", background:chord.color+"22",
                    border:`1px solid ${chord.color}55`, display:"flex", alignItems:"center", justifyContent:"center"}}>
                    <span style={{color:chord.color, fontFamily:"Lato", fontWeight:"900", fontSize:"11px"}}>{chord.label}</span>
                  </div>
                  <span style={{color:chord.color, fontFamily:"Lato", fontSize:"16px", fontWeight:"700"}}>{chord.name}</span>
                </div>
                <span style={{color:"#555", fontFamily:"Lato", fontSize:"11px"}}>
                  {INV_LABELS[chord.inv]} {chord.inv===0?"Position":"Inversion"}
                </span>
              </div>
              <div style={{display:"flex", gap:"6px"}}>
                {chord.arr.map((n,ni) => (
                  <div key={ni} style={{flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:"3px"}}>
                    <div style={{width:"100%", padding:"6px 4px",
                      background:chord.color+"1a", border:`1px solid ${chord.color}44`,
                      borderRadius:"8px", textAlign:"center",
                      boxShadow:`0 2px 6px ${chord.color}1a`}}>
                      <div style={{color:chord.color, fontSize:"14px", fontFamily:"Lato", fontWeight:"700"}}>{n}</div>
                    </div>
                    <div style={{color:"#555", fontSize:"10px", fontFamily:"Lato"}}>{degrees[ni]}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}

    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function PianoApp() {
  const [tab,setTab]=useState("today");
  const [sessions,setSessions]=useState([]);
  const [loaded,setLoaded]=useState(false);

  useEffect(()=>{loadSessions().then(s=>{setSessions(s);setLoaded(true);});},[]);

  const handleSessionComplete=async(session)=>{
    const updated=[...sessions,session];
    setSessions(updated);
    await saveSessions(updated);
    setTab("progress");
  };

  const tabs=[
    {id:"today",label:"Today",icon:"🌟"},
    {id:"chords",label:"Chords",icon:"🎵"},
    {id:"voice",label:"ii–V–I",icon:"🎼"},
    {id:"timer",label:"Practice",icon:"⏱"},
    {id:"progress",label:"Progress",icon:"📈"},
  ];

  return (
    <div style={{background:"#0a1220",minHeight:"100vh",maxWidth:"600px",margin:"0 auto",display:"flex",flexDirection:"column"}}>
      <div style={{background:"#0e1829",borderBottom:"1px solid #1e3a5f",padding:"16px 20px",display:"flex",alignItems:"center",gap:"12px",position:"sticky",top:0,zIndex:10}}>
        <span style={{fontSize:"24px"}}>🎹</span>
        <div style={{flex:1}}>
          <div style={{color:"#c9a84c",fontSize:"18px",fontWeight:"bold",fontFamily:"Lato"}}>Tara's Practice</div>
        </div>
        {sessions.length>0&&(
          <div style={{background:"#1e2a0e",border:"1px solid #3a5a1e",borderRadius:"20px",padding:"4px 12px"}}>
            <span style={{color:"#8abf5a",fontSize:"13px"}}>{calcStreak(sessions)}🔥</span>
          </div>
        )}
      </div>

      <div style={{flex:1,overflowY:"auto",paddingBottom:"80px"}}>
        {!loaded?(
          <div style={{textAlign:"center",padding:"60px",color:"#555"}}>Loading...</div>
        ):tab==="today"?<TodayTab/>:tab==="chords"?<ChordsTab/>:tab==="voice"?<VoiceTab/>:tab==="timer"?<TimerTab onSessionComplete={handleSessionComplete}/>:<ProgressTab sessions={sessions}/>}
      </div>

      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:"600px",
        background:"#0e1829",borderTop:"1px solid #1e3a5f",display:"flex",zIndex:10}}>
        {tabs.map(t=>(
          <button key={t.id} onPointerDown={()=>setTab(t.id)}
            style={{flex:1,padding:"12px 0",background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:"3px"}}>
            <span style={{fontSize:"18px"}}>{t.icon}</span>
            <span style={{fontSize:"11px",color:tab===t.id?"#c9a84c":"#555",fontFamily:"Lato",fontWeight:tab===t.id?"bold":"normal"}}>{t.label}</span>
            {tab===t.id&&<div style={{width:"20px",height:"2px",background:"#c9a84c",borderRadius:"1px"}}/>}
          </button>
        ))}
      </div>
    </div>
  );
}
