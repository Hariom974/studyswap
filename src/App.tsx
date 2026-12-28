import {useEffect,useMemo,useRef,useState} from "react";
import {makeUsers,makeRooms,matchScore,fmtTime,levelFromXp,validBooking,skills,languages,levels,quiz,flashcards,User,Room} from "./lib";
const users=makeUsers(), rooms=makeRooms(users);
const store=(k:string,d:any)=>{try{const v=localStorage.getItem("ss-"+k);return v?JSON.parse(v):d}catch{return d}};
const save=(k:string,v:any)=>localStorage.setItem("ss-"+k,JSON.stringify(v));
const initials=(n:string)=>n.slice(0,2).toUpperCase();
export default function App(){
 const [toast,setToast]=useState(""); const [notif,setNotif]=useState(false); const [read,setRead]=useState(store("read",false));
 const [query,setQuery]=useState(""); const [skill,setSkill]=useState("All skills"); const [lang,setLang]=useState("All languages"); const [level,setLevel]=useState("All levels"); const [sort,setSort]=useState("Best match");
 const [roomQ,setRoomQ]=useState(""); const [mode,setMode]=useState("All modes");
 const [saved,setSaved]=useState<string[]>(store("saved",[])); const [following,setFollowing]=useState<string[]>(store("following",[]));
 const [profile,setProfile]=useState<User|null>(null); const [room,setRoom]=useState<Room|null>(null); const [booking,setBooking]=useState<User|null>(null);
 const [requests,setRequests]=useState<any[]>(store("requests",[])); const [settings,setSettings]=useState(store("settings",{name:"Hariom",teach:"Web design",learn:"Spanish",goal:60}));
 const [showSettings,setShowSettings]=useState(false); const [showHelp,setShowHelp]=useState(false); const [xp,setXp]=useState(store("xp",1250)); const [done,setDone]=useState(store("done",25));
 const [qIdx,setQIdx]=useState(0); const [qScore,setQScore]=useState(0); const [qPicked,setQPicked]=useState<number|null>(null); const [card,setCard]=useState(0); const [flipped,setFlipped]=useState(false);
 const [visible,setVisible]=useState(12); const [activity,setActivity]=useState<string[]>([]);
 useEffect(()=>{save("saved",saved);save("following",following);save("requests",requests);save("settings",settings);save("xp",xp);save("done",done);save("read",read)},[saved,following,requests,settings,xp,done,read]);
 useEffect(()=>{const acts=users.slice(0,14).map((u,i)=>`${u.name} from ${u.city} ${["joined a focus room","booked a swap session","earned a 7-day streak","taught "+u.teach,"is learning "+u.learn][i%5]}`);setActivity(acts);
  const bc=new BroadcastChannel("studyswap");bc.onmessage=e=>setToast(String(e.data));return()=>bc.close()},[]);
 useEffect(()=>{const h=(e:KeyboardEvent)=>{if((e.target as HTMLElement).tagName==="INPUT"||(e.target as HTMLElement).tagName==="TEXTAREA"||(e.target as HTMLElement).tagName==="SELECT")return;
  if(e.key==="/"){e.preventDefault();document.getElementById("search")?.focus()} if(e.key==="?")setShowHelp(true);
  if(e.key==="Escape"){setProfile(null);setRoom(null);setBooking(null);setShowSettings(false);setShowHelp(false);setNotif(false)}};
  window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h)},[]);
 useEffect(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add("in")),{threshold:.12});
  document.querySelectorAll(".reveal").forEach(el=>io.observe(el));return()=>io.disconnect()},[]);
 const say=(m:string)=>{setToast(m);setTimeout(()=>setToast(""),3200)};
 const filtered=useMemo(()=>{let list=users.filter(u=>(skill==="All skills"||u.teach===skill||u.learn===skill)&&(lang==="All languages"||u.language===lang)&&(level==="All levels"||u.level===level)&&(u.name+" "+u.city+" "+u.country+" "+u.teach+" "+u.learn).toLowerCase().includes(query.toLowerCase()));
  if(sort==="Best match")list.sort((a,b)=>matchScore(b,settings.teach,settings.learn)-matchScore(a,settings.teach,settings.learn));
  if(sort==="Top rated")list.sort((a,b)=>b.rating-a.rating); if(sort==="Most sessions")list.sort((a,b)=>b.sessions-a.sessions); return list},[query,skill,lang,level,sort,settings]);
 const roomList=rooms.filter(r=>(mode==="All modes"||r.mode===mode)&&(r.title+r.subject+r.host).toLowerCase().includes(roomQ.toLowerCase()));
 const toggle=(list:string[],set:any,id:string,msg:string)=>{set(list.includes(id)?list.filter(x=>x!==id):[...list,id]);say(msg)};
 const share=(text:string)=>{navigator.clipboard?.writeText(location.href.split("#")[0]+"#"+text);say("Share link copied")};
 const exportData=()=>{const blob=new Blob([JSON.stringify({settings,xp,requests,saved,following},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="studyswap-export.json";a.click();say("Your data exported")};
 return <div>
 <header><a className="brand" href="#top"><span className="logo">⇄</span>StudySwap</a>
  <nav><a href="#rooms">Live rooms</a><a href="#swap">Skill swap</a><a href="#play">Quiz</a><a href="#leaders">Leaderboard</a></nav>
  <div className="head-actions"><button className="icon" aria-label="Notifications" onClick={()=>setNotif(!notif)}>🔔{!read&&<i>3</i>}</button>
  <button className="ghost" onClick={()=>setShowSettings(true)}>Settings</button><a className="btn small" href="#rooms">Study now</a></div>
  {notif&&<div className="notif"><b>Notifications</b><p>Sofia accepted your Spanish swap.</p><p>Your focus room starts in 10 minutes.</p><p>New badge: Consistent Learner.</p><button className="ghost" onClick={()=>{setRead(true);setNotif(false);say("All caught up")}}>Mark all read</button></div>}
 </header>
 <main id="top">
 <section className="hero">
  <div className="hero-copy reveal"><span className="pill">● {users.filter(u=>u.online).length} sample members online · Free forever</span>
  <h1>Learn together.<br/><em>Teach each other.</em></h1>
  <p>Live study rooms to stay focused, and free skill swaps with students in 30 countries. You teach what you know. They teach what you want.</p>
  <div className="cta"><a className="btn" href="#rooms">Join a live room</a><a className="btn light" href="#swap">Find my swap match</a></div>
  <div className="stats"><div><b>60</b><span>Sample members</span></div><div><b>24</b><span>Live rooms</span></div><div><b>20</b><span>Skills to swap</span></div><div><b>$0</b><span>Forever free</span></div></div></div>
  <div className="bento reveal">
   <div className="bcard big"><span className="live">● LIVE</span><h3>Deep Focus — Pomodoro 25/5</h3><div className="avatars">{users.slice(0,8).map(u=><span key={u.id} title={u.name}>{initials(u.name)}</span>)}<span>+31</span></div><div className="progress"><i style={{width:"68%"}}/></div><small>17:04 left · 39 studying now</small></div>
   <div className="bcard"><small>Your match</small><h3>Sofia · Madrid</h3><p>Teaches <b>Spanish</b><br/>Wants <b>Web design</b></p><span className="match">98% match</span></div>
   <div className="bcard gold"><small>Daily goal</small><h3>{done} / {settings.goal} min</h3><div className="progress dark"><i style={{width:Math.min(100,done/settings.goal*100)+"%"}}/></div><button className="ghost" onClick={()=>{setDone(done+25);setXp(xp+50);say("+25 minutes · +50 XP")}}>Log 25 min focus</button></div>
   <div className="bcard"><small>Level {levelFromXp(xp)}</small><h3>{xp} XP</h3><p>🔥 12-day streak<br/>🏅 Consistent Learner</p></div>
  </div>
 </section>
 <div className="ticker"><div>{activity.concat(activity).map((a,i)=><span key={i}>✦ {a}</span>)}</div></div>

 <section id="rooms" className="section reveal"><div className="sec-head"><div><span className="eyebrow">StudyRoom Live</span><h2>Focus is easier together.</h2></div>
 <div className="filters"><input placeholder="Search rooms…" value={roomQ} onChange={e=>setRoomQ(e.target.value)}/><select value={mode} onChange={e=>setMode(e.target.value)}>{["All modes","Silent","Speaking","Group"].map(m=><option key={m}>{m}</option>)}</select></div></div>
 <div className="grid rooms">{roomList.slice(0,9).map(r=><article className="card" key={r.id}><div className="row"><span className="live">● LIVE</span><span className="tag">{r.mode}</span></div>
 <h3>{r.title}</h3><p>Hosted by {r.host} · {r.language} · {r.minutes} min</p><div className="progress"><i style={{width:r.members/r.capacity*100+"%"}}/></div>
 <div className="row"><small>{r.members}/{r.capacity} inside · Sample</small><button className="btn small" onClick={()=>setRoom(r)}>Join room</button></div></article>)}</div>
 {roomList.length===0&&<p className="empty">No rooms match. Try another search.</p>}</section>

 <section id="swap" className="section tint reveal"><div className="sec-head"><div><span className="eyebrow">SkillSwap marketplace</span><h2>Your knowledge is the currency.</h2><p className="sub">You teach <b>{settings.teach}</b> · You want <b>{settings.learn}</b> · <button className="link" onClick={()=>setShowSettings(true)}>Change</button></p></div></div>
 <div className="filters wrap"><input id="search" placeholder="Search name, city, skill…  ( / )" value={query} onChange={e=>setQuery(e.target.value)}/>
 <select value={skill} onChange={e=>setSkill(e.target.value)}><option>All skills</option>{skills.map(s=><option key={s}>{s}</option>)}</select>
 <select value={lang} onChange={e=>setLang(e.target.value)}><option>All languages</option>{languages.map(s=><option key={s}>{s}</option>)}</select>
 <select value={level} onChange={e=>setLevel(e.target.value)}><option>All levels</option>{levels.map(s=><option key={s}>{s}</option>)}</select>
 <select value={sort} onChange={e=>setSort(e.target.value)}>{["Best match","Top rated","Most sessions"].map(s=><option key={s}>{s}</option>)}</select></div>
 <div className="grid people">{filtered.slice(0,visible).map(u=>{const m=matchScore(u,settings.teach,settings.learn);return <article className="card person" key={u.id}>
  <div className="row"><button className="avatar" onClick={()=>setProfile(u)}>{initials(u.name)}{u.online&&<i/>}</button><span className="match">{m}% match</span></div>
  <h3><button className="link name" onClick={()=>setProfile(u)}>{u.name}</button> <small>{u.city}, {u.country}</small></h3>
  <p>Teaches <b>{u.teach}</b> · {u.level}<br/>Wants <b>{u.learn}</b></p>
  <small>★ {u.rating} · {u.sessions} sessions · 🔥 {u.streak} days · Sample member</small>
  <div className="row actions"><button className="btn small" onClick={()=>setBooking(u)}>Swap & book</button>
  <button className="ghost" onClick={()=>toggle(saved,setSaved,u.id,saved.includes(u.id)?"Removed from saved":"Saved")}>{saved.includes(u.id)?"Saved ♥":"Save"}</button>
  <button className="ghost" onClick={()=>share(u.id)}>Share</button></div></article>})}</div>
 {filtered.length===0&&<p className="empty">No matches yet. Clear a filter to see more people.</p>}
 {visible<filtered.length&&<button className="btn light center" onClick={()=>setVisible(visible+12)}>Load more people ({filtered.length-visible} left)</button>}</section>

 <section className="section reveal"><span className="eyebrow">How it works</span><h2>Three steps. Zero money.</h2>
 <div className="grid three">{[["1 · Say what you teach","Guitar, Spanish, Python — anything you know well."],["2 · Get matched live","Our matching score finds people who want your skill and teach yours."],["3 · Study & swap","Focus together in a live room, then teach each other in booked sessions."]].map(([t,d])=><article className="card" key={t}><h3>{t}</h3><p>{d}</p></article>)}</div></section>

 <section id="play" className="section tint reveal"><div className="grid two">
  <article className="card play"><span className="eyebrow">Quiz battle</span><h2>Question {Math.min(qIdx+1,quiz.length)} of {quiz.length}</h2>
  {qIdx<quiz.length ? <div><p className="q">{quiz[qIdx].q}</p>{quiz[qIdx].a.map((a,i)=>(<button key={a} className={"option "+(qPicked===null?"":i===quiz[qIdx].c?"right":i===qPicked?"wrong":"")} onClick={()=>{if(qPicked!==null)return;setQPicked(i);if(i===quiz[qIdx].c){setQScore(qScore+1);setXp(xp+20)}}}>{a}</button>))}
  {qPicked!==null && <button className="btn" onClick={()=>{setQIdx(qIdx+1);setQPicked(null)}}>Next question</button>}</div>
  : <div><p className="q">You scored {qScore} of {quiz.length}</p><button className="btn" onClick={()=>{setQIdx(0);setQScore(0)}}>Play again</button></div>}</article>
  <article className="card play"><span className="eyebrow">Flashcards</span><h2>Tap to flip</h2>
  <button className="flash" onClick={()=>setFlipped(!flipped)}>{flipped?flashcards[card].back:flashcards[card].front}</button>
  <div className="row"><button className="ghost" onClick={()=>{setCard((card+flashcards.length-1)%flashcards.length);setFlipped(false)}}>← Prev</button><small>{card+1} / {flashcards.length}</small><button className="ghost" onClick={()=>{setCard((card+1)%flashcards.length);setFlipped(false)}}>Next →</button></div></article>
 </div></section>

 <section id="leaders" className="section reveal"><span className="eyebrow">Leaderboard · Sample members</span><h2>This week's most generous teachers.</h2>
 <div className="grid three">{[...users].sort((a,b)=>b.xp-a.xp).slice(0,6).map((u,i)=><article className="card leader" key={u.id}><span className="rank">#{i+1}</span><div><h3>{u.name} <small>{u.country}</small></h3><p>{u.xp} XP · ★ {u.rating} · 🔥 {u.streak} days</p></div><button className="ghost" onClick={()=>toggle(following,setFollowing,u.id,following.includes(u.id)?"Unfollowed":"Following "+u.name)}>{following.includes(u.id)?"Following":"Follow"}</button></article>)}</div>
 <div className="badges">{["🏅 First Swap","🔥 7-Day Streak","🎓 Generous Teacher","🌍 Global Friend","⏱ Focus Master","⭐ 5-Star Partner"].map(b=><span key={b}>{b}</span>)}</div></section>

 <section className="section cta-band reveal"><h2>Someone, somewhere, wants to learn what you know.</h2><p>Join a room. Make a swap. Keep your streak alive.</p><a className="btn gold-btn" href="#swap">Find my match — free</a></section>
 </main>
 <footer><div><b>StudySwap</b><p>Learn together. Teach each other.<br/>Built for VentureForge · Everyday Life & Learning.</p></div>
 <div><b>Explore</b><a href="#rooms">Live rooms</a><a href="#swap">Skill swap</a><a href="#play">Quiz</a></div>
 <div><b>You</b><button className="link" onClick={()=>setShowSettings(true)}>Settings</button><button className="link" onClick={exportData}>Export my data</button><button className="link" onClick={()=>setShowHelp(true)}>Keyboard shortcuts</button></div>
 <div><b>Honest note</b><p>Members and rooms shown are labelled sample data for this hackathon demo. Your settings, bookings and progress are saved on this device.</p></div></footer>

 {profile&&<Drawer close={()=>setProfile(null)}><div className="avatar big">{initials(profile.name)}</div><h2>{profile.name}</h2><p>{profile.city}, {profile.country} · {profile.language} · Sample member</p>
 <p>Teaches <b>{profile.teach}</b> ({profile.level})<br/>Wants <b>{profile.learn}</b></p><p>★ {profile.rating} · {profile.sessions} sessions · 🔥 {profile.streak}-day streak · Level {levelFromXp(profile.xp)}</p>
 <div className="reviews"><b>Recent reviews</b><p>“Patient, clear, and always on time.” — Sample review</p><p>“Our swap sessions fly by.” — Sample review</p></div>
 <div className="row"><button className="btn" onClick={()=>{setBooking(profile);setProfile(null)}}>Swap & book</button>
 <button className="ghost" onClick={()=>toggle(following,setFollowing,profile.id,"Follow updated")}>{following.includes(profile.id)?"Following":"Follow"}</button></div></Drawer>}
 {room&&<RoomModal room={room} close={()=>setRoom(null)} say={say} onFocus={()=>{setDone(done+25);setXp(xp+50)}}/>}
 {booking&&<Booking user={booking} settings={settings} close={()=>setBooking(null)} onBook={(r:any)=>{setRequests([r,...requests]);setBooking(null);say("Swap booked with "+r.with+" · "+r.date+" "+r.slot)}}/>}
 {showSettings&&<Drawer close={()=>setShowSettings(false)}><h2>Your profile</h2>
  <label>Your name<input value={settings.name} onChange={e=>setSettings({...settings,name:e.target.value})}/></label>
  <label>I can teach<select value={settings.teach} onChange={e=>setSettings({...settings,teach:e.target.value})}>{skills.map(s=><option key={s}>{s}</option>)}</select></label>
  <label>I want to learn<select value={settings.learn} onChange={e=>setSettings({...settings,learn:e.target.value})}>{skills.map(s=><option key={s}>{s}</option>)}</select></label>
  <label>Daily goal (minutes)<input type="number" min="10" max="480" value={settings.goal} onChange={e=>setSettings({...settings,goal:+e.target.value||60})}/></label>
  <p>Level {levelFromXp(xp)} · {xp} XP · {requests.length} swap bookings · {saved.length} saved</p>
  {requests.length>0&&<div className="reviews"><b>Your bookings</b>{requests.map((r:any,i:number)=><p key={i}>{r.with} · {r.date} at {r.slot} · {r.skill}</p>)}</div>}
  <div className="row"><button className="btn" onClick={()=>{setShowSettings(false);say("Profile saved — matches updated")}}>Save profile</button><button className="ghost" onClick={exportData}>Export data</button></div></Drawer>}
 {showHelp&&<Drawer close={()=>setShowHelp(false)}><h2>Keyboard shortcuts</h2><p><kbd>/</kbd> Search people<br/><kbd>?</kbd> This help<br/><kbd>Esc</kbd> Close dialogs</p><button className="btn" onClick={()=>setShowHelp(false)}>Got it</button></Drawer>}
 {toast&&<div className="toast">{toast}</div>}
 </div>
}
function Drawer({children,close}:any){return <div className="overlay" onClick={close}><aside className="drawer" onClick={e=>e.stopPropagation()}><button className="close" aria-label="Close" onClick={close}>✕</button>{children}</aside></div>}
function Booking({user,settings,close,onBook}:any){
 const [date,setDate]=useState(new Date(Date.now()+86400000).toISOString().slice(0,10));const [slot,setSlot]=useState("17:00");const [msg,setMsg]=useState(`Hi ${user.name}! I can teach you ${settings.teach} if you teach me ${user.teach}.`);
 return <Drawer close={close}><h2>Swap with {user.name}</h2><p>{user.name} teaches <b>{user.teach}</b> and wants <b>{user.learn}</b>. You teach <b>{settings.teach}</b>.</p>
 <label>Session date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
 <label>Time slot<select value={slot} onChange={e=>setSlot(e.target.value)}>{["09:00","11:00","15:00","17:00","19:00","21:00"].map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Message<textarea value={msg} onChange={e=>setMsg(e.target.value)} rows={3}/></label>
 {!validBooking(date,slot)&&<p className="error">Please choose a valid date and time.</p>}
 <button className="btn" disabled={!validBooking(date,slot)||!msg.trim()} onClick={()=>onBook({with:user.name,date,slot,skill:user.teach,message:msg})}>Send swap request & book</button></Drawer>}
function RoomModal({room,close,say,onFocus}:any){
 const [sec,setSec]=useState(room.minutes*60);const [run,setRun]=useState(false);const [chat,setChat]=useState([{n:room.host,t:"Welcome! Set your goal for this session."},{n:"Sofia",t:"Focusing on Spanish verbs today."}]);const [text,setText]=useState("");
 const [goals,setGoals]=useState([{t:"Finish one Pomodoro",d:false},{t:"Review 20 flashcards",d:false},{t:"Teach one mini-lesson",d:false}]);const audio=useRef<any>(null);
 useEffect(()=>{if(!run)return;const id=setInterval(()=>setSec((s:number)=>{if(s<=1){setRun(false);onFocus();say("Session complete · +50 XP");return room.minutes*60}return s-1}),1000);return()=>clearInterval(id)},[run]);
 const ambient=(kind:string)=>{try{if(audio.current){audio.current.close();audio.current=null;if(kind==="off")return}
  const ctx=new AudioContext();const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=buf.getChannelData(0);let last=0;
  for(let i=0;i<d.length;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=kind==="rain"?w*.12:last*3}
  const src=ctx.createBufferSource();src.buffer=buf;src.loop=true;const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=kind==="rain"?900:500;
  const g=ctx.createGain();g.gain.value=.5;src.connect(f).connect(g).connect(ctx.destination);src.start();audio.current=ctx;say(kind==="rain"?"Rain ambience on":"Café ambience on")}catch{say("Audio not available in this browser")}};
 const send=()=>{if(!text.trim())return;setChat([...chat,{n:"You",t:text}]);setText("");setTimeout(()=>setChat(c=>[...c,{n:room.host,t:"Great goal — you have got this! (simulated reply)"}]),900)};
 return <Drawer close={()=>{audio.current?.close();close()}}><span className="live">● LIVE ROOM</span><h2>{room.title}</h2>
 <p>{room.members} inside · hosted by {room.host} · Sample room, simulated chat</p>
 <div className="timer">{fmtTime(sec)}</div>
 <div className="row"><button className="btn" onClick={()=>setRun(!run)}>{run?"Pause":"Start focus"}</button><button className="ghost" onClick={()=>{setSec(room.minutes*60);setRun(false)}}>Reset</button>
 <button className="ghost" onClick={()=>ambient("rain")}>Rain sound</button><button className="ghost" onClick={()=>ambient("cafe")}>Café sound</button><button className="ghost" onClick={()=>ambient("off")}>Sound off</button></div>
 <h3>Session goals</h3>{goals.map((g,i)=><label className="check" key={g.t}><input type="checkbox" checked={g.d} onChange={()=>setGoals(goals.map((x,j)=>j===i?{...x,d:!x.d}:x))}/> {g.t}</label>)}
 <h3>Room chat</h3><div className="chat">{chat.map((c,i)=><p key={i}><b>{c.n}:</b> {c.t}</p>)}</div>
 <div className="row"><input placeholder="Say something encouraging…" value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}/><button className="btn small" onClick={send}>Send</button></div></Drawer>}
