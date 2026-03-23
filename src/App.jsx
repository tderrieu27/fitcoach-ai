import { useState, useEffect, useRef, useCallback } from "react";

// ─── TOKENS ──────────────────────────────────────────────────────────────────
const T = {
  bg: "#07080d", surface: "#0e0f16", card: "#13141e", border: "#1c1d2e",
  accent: "#d4f54a", accentDim: "#b8d83e", text: "#eeeef2", muted: "#5a5b72",
  soft: "#9899b0", danger: "#ff5572", blue: "#4db8ff", purple: "#9f7efe", orange: "#ff8c42",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;600;700&family=Outfit:wght@300;400;500;600&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  body{background:${T.bg};color:${T.text};font-family:'Outfit',sans-serif;min-height:100vh;}
  .H{font-family:'Oswald',sans-serif;letter-spacing:0.03em;text-transform:uppercase;}
  .btn{display:inline-flex;align-items:center;justify-content:center;background:${T.accent};color:#07080d;border:none;border-radius:10px;padding:13px 24px;font-family:'Outfit',sans-serif;font-weight:600;font-size:15px;cursor:pointer;transition:all .18s;width:100%;}
  .btn:hover{background:${T.accentDim};transform:translateY(-1px);}
  .btn:disabled{opacity:.35;cursor:not-allowed;transform:none;}
  .btn-ghost{background:transparent;color:${T.text};border:1px solid ${T.border};border-radius:10px;padding:10px 18px;font-family:'Outfit',sans-serif;font-size:13px;cursor:pointer;transition:all .18s;}
  .btn-ghost:hover{border-color:${T.accent};color:${T.accent};}
  .btn-ghost.sel{border-color:${T.accent};color:${T.accent};background:rgba(212,245,74,.07);}
  .input{width:100%;background:${T.surface};border:1px solid ${T.border};border-radius:10px;padding:12px 16px;color:${T.text};font-family:'Outfit',sans-serif;font-size:15px;outline:none;transition:border-color .18s;}
  .input:focus{border-color:${T.accent};}
  .input::placeholder{color:${T.muted};}
  .card{background:${T.card};border:1px solid ${T.border};border-radius:16px;}
  .label{font-size:12px;font-weight:600;color:${T.muted};text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px;display:block;}
  .tab{padding:9px 14px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:500;color:${T.muted};border:none;background:transparent;white-space:nowrap;font-family:'Outfit',sans-serif;transition:all .18s;}
  .tab.on{background:rgba(212,245,74,.1);color:${T.accent};}
  .tab:hover:not(.on){color:${T.text};}
  .exo-card{background:${T.surface};border:1px solid ${T.border};border-radius:12px;padding:14px 16px;margin-bottom:8px;cursor:pointer;transition:all .18s;}
  .exo-card:hover{border-color:${T.accent};}
  .exo-card.open{border-color:${T.accent};background:rgba(212,245,74,.04);}
  .pill{display:inline-flex;align-items:center;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;}
  .pill-g{background:rgba(212,245,74,.12);color:${T.accent};}
  .pill-b{background:rgba(77,184,255,.12);color:${T.blue};}
  .pill-p{background:rgba(159,126,254,.12);color:${T.purple};}
  .pill-o{background:rgba(255,140,66,.12);color:${T.orange};}
  .pill-r{background:rgba(255,85,114,.12);color:${T.danger};}
  .check{width:26px;height:26px;border-radius:50%;border:2px solid ${T.border};background:transparent;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;font-size:13px;flex-shrink:0;}
  .check.done{background:${T.accent};border-color:${T.accent};color:#07080d;font-weight:700;}
  .fade{animation:fadeUp .35s ease;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);}}
  .pulse{animation:pulse 1.8s infinite;}
  @keyframes pulse{0%,100%{opacity:1;}50%{opacity:.4;}}
  ::-webkit-scrollbar{width:4px;}
  ::-webkit-scrollbar-thumb{background:${T.border};border-radius:2px;}
  .avatar{width:42px;height:42px;border-radius:50%;background:${T.accent};color:#07080d;display:flex;align-items:center;justify-content:center;font-family:'Oswald',sans-serif;font-size:18px;font-weight:700;flex-shrink:0;}
  .ring{position:relative;display:inline-flex;align-items:center;justify-content:center;}
  .badge-icon{font-size:28px;filter:grayscale(1);opacity:.35;transition:all .3s;}
  .badge-icon.earned{filter:none;opacity:1;}
  .timer-circle{transition:stroke-dashoffset .5s linear;}
`;

// ─── EXERCISE DB ─────────────────────────────────────────────────────────────
const EDB = {
  "Pompes":{muscles:"Pectoraux, triceps, épaules",howto:"Mains largeur d'épaules, corps droit. Descends jusqu'à frôler le sol, pousse pour revenir. Abdos contractés.",tips:"Ne laisse pas les hanches s'affaisser. Expire en montant.",cat:"push"},
  "Pompes diamant":{muscles:"Triceps, pectoraux internes",howto:"Forme un diamant avec tes index et pouces sous la poitrine. Descends lentement, coudes près du corps.",tips:"Mouvement lent = meilleure activation des triceps.",cat:"push"},
  "Pompes archer":{muscles:"Pectoraux, deltoïdes, biceps",howto:"En position pompe large, décale le poids sur un bras en étendant l'autre sur le côté. Alterne.",tips:"Contrôle la descente, ne t'effondre pas.",cat:"push"},
  "Pike push-ups":{muscles:"Épaules, trapèzes",howto:"En V inversé (fesses en l'air), fléchis les coudes pour amener la tête vers le sol.",tips:"Plus le V est prononcé, plus les épaules travaillent.",cat:"push"},
  "Dips sur chaise":{muscles:"Triceps, pectoraux inférieurs",howto:"Mains sur le bord d'une chaise derrière toi, jambes tendues. Descends à 90° aux coudes puis remonte.",tips:"Garde le dos proche de la chaise pour cibler les triceps.",cat:"push"},
  "Planche":{muscles:"Core, abdos, lombaires, épaules",howto:"Sur avant-bras et orteils. Corps parfaitement droit. Abdos et fessiers contractés. Respire régulièrement.",tips:"Évite de lever les fesses ou de laisser le bassin descendre.",cat:"core"},
  "Pistol squat":{muscles:"Quadriceps, fessiers, ischio-jambiers, équilibre",howto:"Debout sur une jambe, étends l'autre devant toi. Descends en squat sur une jambe, puis remonte.",tips:"Commence par t'aider d'un mur si nécessaire.",cat:"legs"},
  "Jump squat":{muscles:"Quadriceps, fessiers, mollets, cardio",howto:"Squat classique puis explose vers le haut en sautant. Réceptionne doucement en fléchissant les genoux.",tips:"Réception souple = protection des genoux.",cat:"legs"},
  "Fentes sautées":{muscles:"Quadriceps, fessiers, mollets, cardio",howto:"En fente, saute et alterne les jambes en l'air. Réceptionne en fente avec l'autre jambe devant.",tips:"Garde les genoux dans l'alignement des pieds à la réception.",cat:"legs"},
  "Burpees":{muscles:"Full body, cardio",howto:"Debout → squat → mains au sol → pieds en arrière → pompe → ramène les pieds → saut bras levés.",tips:"Rythme régulier > vitesse maximale. La respiration est clé.",cat:"cardio"},
  "Mountain climbers":{muscles:"Abdos, hip flexors, épaules, cardio",howto:"En position pompe haute, ramène alternativement chaque genou vers la poitrine rapidement.",tips:"Imagine que tu escalades un mur à l'horizontale.",cat:"core"},
  "L-sit":{muscles:"Abdos, hip flexors, triceps",howto:"Assis au sol, mains à plat à côté des hanches. Pousse pour soulever le corps, jambes tendues à l'horizontale.",tips:"Commence par une jambe fléchie si c'est trop difficile.",cat:"core"},
  "Dragon flag":{muscles:"Abdos entiers, lombaires, épaules",howto:"Allongé, attrape le banc derrière ta tête. Monte le corps en ligne rigide en t'appuyant sur les épaules, descends lentement.",tips:"La descente est la phase la plus importante. Ne t'effondre pas.",cat:"core"},
  "Hollow body hold":{muscles:"Abdos, hip flexors, stabilisateurs",howto:"Sur le dos, tends bras et jambes à 45°, soulève épaules et pieds. Bas du dos contre le sol.",tips:"Si trop dur, fléchis les genoux ou garde les bras le long du corps.",cat:"core"},
  "Australian pull-ups":{muscles:"Dos, biceps, core",howto:"Sous une table solide, attrape le bord. Corps en planche inclinée. Tire la poitrine vers la table.",tips:"Plus ton corps est horizontal, plus c'est difficile.",cat:"pull"},
  "Nordic curl":{muscles:"Ischio-jambiers (excentrique)",howto:"À genoux, pieds bloqués. Descends lentement en avant en résistant avec les ischio-jambiers. Remonte avec les mains.",tips:"C'est très difficile. Commence par des descentes très lentes.",cat:"legs"},
  "Squat":{muscles:"Quadriceps, fessiers, ischio-jambiers",howto:"Pieds largeur d'épaules. Descends comme pour t'asseoir, genoux dans l'alignement des pieds. Dos droit.",tips:"Descends au moins jusqu'à ce que les cuisses soient parallèles au sol.",cat:"legs"},
  "Fentes":{muscles:"Quadriceps, fessiers, ischio-jambiers",howto:"Un pied devant, un derrière. Descends le genou arrière sans toucher le sol. Buste droit.",tips:"Le genou avant ne doit pas dépasser la pointe du pied.",cat:"legs"},
  "Gainage latéral":{muscles:"Obliques, abdos, stabilisateurs",howto:"Sur l'avant-bras et le côté du pied. Soulève les hanches en ligne droite. Tiens la position.",tips:"Contracte les fessiers pour plus de stabilité.",cat:"core"},
  "Sprint sur place":{muscles:"Cardio, mollets, hip flexors",howto:"Monte les genoux le plus haut possible en alternant rapidement les jambes, comme un sprint sur place.",tips:"Garde les épaules détendues. L'intensité vient des jambes.",cat:"cardio"},
  "Box jump":{muscles:"Quadriceps, fessiers, mollets, explosivité",howto:"Face à une surface stable, fléchis les genoux et saute dessus en atterrissant avec les deux pieds.",tips:"Réceptionne en souplesse pour éviter les chocs articulaires.",cat:"legs"},
};

// ─── PROGRAM GENERATOR (progressive by week) ────────────────────────────────
function generateProgram(profile, week = 1) {
  const isAdv = profile.level === "Avancé";
  const isMid = profile.level === "Intermédiaire";
  const mult = Math.min(week, 6);
  const extraRep = Math.floor((mult - 1) / 2);
  const addRep = (base) => {
    const [sets, reps] = base.split("x");
    const isTime = reps && reps.includes("s");
    if (isTime) { const v = parseInt(reps) + extraRep * 5; return `${sets}x${v}s`; }
    const v = parseInt(reps) + extraRep * 2;
    return `${sets}x${v}`;
  };
  const addSet = (base) => {
    if (mult < 3) return base;
    const [sets, reps] = base.split("x");
    return `${parseInt(sets) + 1}x${reps}`;
  };
  const prog = (base) => mult >= 4 ? addSet(addRep(base)) : addRep(base);

  const push = {
    day: "LUNDI", label: "Poussée — Haut du corps", icon: "💪",
    exercises: profile.goal === "Prise de muscle" ? [
      {name:"Pompes",sets:prog(isAdv?"5x15":isMid?"4x12":"3x8"),note:"tempo lent"},
      {name:"Pompes diamant",sets:prog(isAdv?"4x12":"3x10"),note:"triceps"},
      {name:"Pike push-ups",sets:prog(isAdv?"4x12":"3x8"),note:"épaules"},
      {name:"Dips sur chaise",sets:prog(isAdv?"4x15":"3x10"),note:""},
    ] : [
      {name:"Pompes archer",sets:prog(isAdv?"4x8":"3x6"),note:"chaque côté"},
      {name:"Dips sur chaise",sets:prog(isAdv?"4x12":"3x10"),note:""},
      {name:"Pike push-ups",sets:prog(isAdv?"4x10":"3x8"),note:""},
      {name:"Planche",sets:prog(isAdv?"4x45s":"3x30s"),note:""},
    ]
  };
  const legs = {
    day: "MARDI", label: "Bas du corps — Puissance", icon: "🦵",
    exercises: profile.goal === "Perte de poids" ? [
      {name:"Jump squat",sets:prog(isAdv?"5x20":isMid?"4x15":"3x10"),note:"explosif"},
      {name:"Fentes sautées",sets:prog(isAdv?"4x16":"3x12"),note:"chaque jambe"},
      {name:"Burpees",sets:prog(isAdv?"4x15":"3x10"),note:""},
      {name:"Sprint sur place",sets:prog(isAdv?"8x20s":"6x15s"),note:"repos 10s"},
    ] : [
      {name:isAdv?"Pistol squat":"Squat",sets:prog(isAdv?"4x6":isMid?"4x12":"3x10"),note:isAdv?"chaque jambe":""},
      {name:"Jump squat",sets:prog(isAdv?"4x15":"3x12"),note:""},
      {name:"Fentes",sets:prog(isAdv?"4x12":"3x10"),note:"chaque côté"},
      {name:isAdv?"Nordic curl":"Fentes sautées",sets:prog(isAdv?"3x6":"3x10"),note:isAdv?"excentrique":""},
    ]
  };
  const recup = {day:"MERCREDI",label:"Récupération active",icon:"🧘",rest:true,exercises:[{name:"Mobilité + stretching",sets:"20–30 min",note:"yoga, marche légère"}]};
  const core = {
    day: "JEUDI", label: "Core & Tirage", icon: "🔥",
    exercises: [
      {name:isAdv?"Dragon flag":"Planche",sets:prog(isAdv?"4x6":isMid?"4x40s":"3x25s"),note:""},
      {name:isAdv?"L-sit":"Mountain climbers",sets:prog(isAdv?"4x20s":isMid?"4x20":"3x15"),note:""},
      {name:"Australian pull-ups",sets:prog(isAdv?"4x12":isMid?"3x10":"3x6"),note:""},
      {name:isAdv?"Hollow body hold":"Gainage latéral",sets:prog(isAdv?"4x30s":"3x30s"),note:isAdv?"":"chaque côté"},
    ]
  };
  const cardio = {
    day: "VENDREDI", label: "Cardio & Explosivité", icon: "⚡",
    exercises: [
      {name:"Burpees",sets:prog(isAdv?"5x15":isMid?"4x10":"3x8"),note:""},
      {name:"Mountain climbers",sets:prog(isAdv?"4x30":"3x20"),note:"rythme soutenu"},
      {name:"Jump squat",sets:prog(isAdv?"4x20":"3x15"),note:""},
      {name:isAdv?"Box jump":"Sprint sur place",sets:prog(isAdv?"4x10":"4x20s"),note:""},
    ]
  };
  const full = {
    day: "SAMEDI", label: "Full Body — Circuit", icon: "🏋️",
    exercises: [
      {name:"Pompes",sets:prog("4x10"),note:"circuit"},
      {name:isAdv?"Pistol squat":"Squat",sets:prog("4x10"),note:"circuit"},
      {name:"Mountain climbers",sets:prog("4x20"),note:"circuit"},
      {name:"Dips sur chaise",sets:prog("4x10"),note:"circuit"},
    ]
  };
  const repos = {day:"DIMANCHE",label:"Repos total",icon:"💤",rest:true,exercises:[{name:"Récupération complète",sets:"—",note:"sommeil, nutrition, hydratation"}]};
  return [push, legs, recup, core, cardio, full, repos];
}

// ─── CALORIES ────────────────────────────────────────────────────────────────
function calcCalories(profile) {
  const w = parseFloat(profile.weight) || 70;
  const a = parseInt(profile.age) || 25;
  const bmr = 10 * w + 6.25 * 170 - 5 * a + 5;
  const activity = { "Débutant": 1.375, "Intermédiaire": 1.55, "Avancé": 1.725 };
  const tdee = Math.round(bmr * (activity[profile.level] || 1.55));
  const targets = {
    "Prise de muscle": { cal: tdee + 250, protein: Math.round(w * 2), carbs: Math.round(w * 4.5), fat: Math.round(w * 1) },
    "Perte de poids": { cal: tdee - 400, protein: Math.round(w * 1.8), carbs: Math.round(w * 2.5), fat: Math.round(w * 0.8) },
    "Performance": { cal: tdee + 100, protein: Math.round(w * 2), carbs: Math.round(w * 5), fat: Math.round(w * 1) },
    "Bien-être général": { cal: tdee, protein: Math.round(w * 1.6), carbs: Math.round(w * 3.5), fat: Math.round(w * 1) },
  };
  return { tdee, ...targets[profile.goal] };
}

// ─── BADGES ──────────────────────────────────────────────────────────────────
const BADGES = [
  { id: "first_session", icon: "🌱", name: "Première séance", desc: "Complète ton premier exercice", check: (u) => Object.values(u.done || {}).some(Boolean) },
  { id: "week1", icon: "🔥", name: "Semaine 1", desc: "Complète 5 exercices en une semaine", check: (u) => Object.values(u.done || {}).filter(Boolean).length >= 5 },
  { id: "fullday", icon: "💪", name: "Journée parfaite", desc: "Complète tous les exercices d'une journée", check: (u, prog) => prog.filter(d=>!d.rest).some((d,di) => d.exercises.every((_,ei) => (u.done||{})[`${di}-${ei}`])) },
  { id: "week_done", icon: "🏆", name: "Semaine parfaite", desc: "Complète toutes les séances de la semaine", check: (u, prog) => prog.filter(d=>!d.rest).every((d,di) => d.exercises.every((_,ei) => (u.done||{})[`${di}-${ei}`])) },
  { id: "streak3", icon: "⚡", name: "Trilogie", desc: "Entraîne-toi 3 jours de suite", check: (u) => (u.streak || 0) >= 3 },
  { id: "week4", icon: "🎯", name: "1 mois de sport", desc: "Complète 4 semaines d'entraînement", check: (u) => (u.currentWeek || 1) >= 4 },
  { id: "advanced", icon: "🌟", name: "Athlète confirmé", desc: "Atteins la semaine 6 du programme", check: (u) => (u.currentWeek || 1) >= 6 },
  { id: "nutrition", icon: "🥗", name: "Nutrition pro", desc: "Consulte le plan nutrition 5 fois", check: (u) => (u.nutritionViews || 0) >= 5 },
];

// ─── TIMER COMPONENT ─────────────────────────────────────────────────────────
function RestTimer({ onClose }) {
  const [duration, setDuration] = useState(90);
  const [timeLeft, setTimeLeft] = useState(null);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0) {
      setRunning(false);
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, timeLeft]);

  const start = (d) => { setDuration(d); setTimeLeft(d); setRunning(true); };
  const reset = () => { clearInterval(intervalRef.current); setTimeLeft(null); setRunning(false); };
  const toggle = () => setRunning(r => !r);

  const pct = timeLeft !== null ? timeLeft / duration : 1;
  const r = 54; const circ = 2 * Math.PI * r;
  const dash = circ * pct;
  const mins = timeLeft !== null ? Math.floor(timeLeft / 60) : Math.floor(duration / 60);
  const secs = timeLeft !== null ? timeLeft % 60 : duration % 60;
  const color = pct > 0.5 ? T.accent : pct > 0.25 ? T.orange : T.danger;

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(7,8,13,.9)",backdropFilter:"blur(8px)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:24,padding:32,maxWidth:340,width:"100%",textAlign:"center"}}>
        <h2 className="H" style={{fontSize:28,color:T.accent,marginBottom:6}}>MINUTEUR DE REPOS</h2>
        <p style={{color:T.muted,fontSize:13,marginBottom:28}}>Récupère avant la prochaine série</p>

        <div style={{display:"flex",justifyContent:"center",marginBottom:24}}>
          <svg width="130" height="130" viewBox="0 0 130 130">
            <circle cx="65" cy="65" r={r} fill="none" stroke={T.border} strokeWidth="8"/>
            <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="8"
              strokeDasharray={circ} strokeDashoffset={circ - dash}
              strokeLinecap="round" transform="rotate(-90 65 65)"
              className="timer-circle"/>
            <text x="65" y="60" textAnchor="middle" fill={T.text} fontSize="28" fontFamily="Oswald" fontWeight="700">
              {String(mins).padStart(2,"0")}:{String(secs).padStart(2,"0")}
            </text>
            <text x="65" y="78" textAnchor="middle" fill={T.muted} fontSize="11" fontFamily="Outfit">
              {running ? "en cours" : timeLeft === 0 ? "terminé !" : "en pause"}
            </text>
          </svg>
        </div>

        {timeLeft === null ? (
          <div>
            <p style={{color:T.muted,fontSize:13,marginBottom:12}}>Choisir la durée :</p>
            <div style={{display:"flex",gap:8,justifyContent:"center",marginBottom:16}}>
              {[30,60,90,120].map(s => (
                <button key={s} onClick={() => start(s)}
                  style={{padding:"10px 16px",background:T.surface,border:`1px solid ${T.border}`,borderRadius:10,color:T.text,cursor:"pointer",fontFamily:"'Outfit',sans-serif",fontSize:14,fontWeight:600}}>
                  {s < 60 ? s+"s" : s/60+"min"}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{display:"flex",gap:10,marginBottom:16}}>
            <button onClick={toggle} className="btn" style={{flex:1}}>
              {running ? "⏸ Pause" : "▶ Reprendre"}
            </button>
            <button onClick={reset}
              style={{padding:"13px 18px",background:T.surface,border:`1px solid ${T.border}`,borderRadius:10,cursor:"pointer",fontSize:18}}>
              ↺
            </button>
          </div>
        )}

        <button onClick={onClose}
          style={{background:"transparent",border:"none",color:T.muted,cursor:"pointer",fontSize:14,fontFamily:"'Outfit',sans-serif"}}>
          Fermer
        </button>
      </div>
    </div>
  );
}

// ─── MINI CHART ──────────────────────────────────────────────────────────────
function MiniChart({ data, color, label }) {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data, 1);
  const W = 260; const H = 80; const pad = 10;
  const points = data.map((v, i) => {
    const x = pad + (i / Math.max(data.length - 1, 1)) * (W - pad * 2);
    const y = H - pad - (v / max) * (H - pad * 2);
    return `${x},${y}`;
  }).join(" ");
  const areaPoints = `${pad},${H - pad} ${points} ${pad + (data.length - 1) / Math.max(data.length - 1, 1) * (W - pad * 2)},${H - pad}`;

  return (
    <div style={{marginBottom:12}}>
      <div style={{fontSize:11,color:T.muted,marginBottom:6,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.08em"}}>{label}</div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{overflow:"visible"}}>
        <defs>
          <linearGradient id={`g${label}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
            <stop offset="100%" stopColor={color} stopOpacity="0"/>
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill={`url(#g${label})`}/>
        <polyline points={points} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        {data.map((v, i) => {
          const x = pad + (i / Math.max(data.length - 1, 1)) * (W - pad * 2);
          const y = H - pad - (v / max) * (H - pad * 2);
          return <circle key={i} cx={x} cy={y} r="4" fill={color}/>;
        })}
      </svg>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:2}}>
        {data.map((v,i) => <span key={i} style={{fontSize:10,color:T.muted}}>S{i+1}</span>)}
      </div>
    </div>
  );
}

// ─── EXERCISE CARD ───────────────────────────────────────────────────────────
function ExoCard({ex, dayIdx, exIdx, done, toggleDone, onTimerOpen}) {
  const [open, setOpen] = useState(false);
  const db = EDB[ex.name];
  const key = `${dayIdx}-${exIdx}`;
  const catColor = {push:T.orange, pull:T.blue, legs:T.accent, core:T.purple, cardio:T.danger};
  const catLabel = {push:"Poussée", pull:"Tirage", legs:"Jambes", core:"Core", cardio:"Cardio"};

  return (
    <div className={"exo-card"+(open?" open":"")} onClick={() => setOpen(o=>!o)}>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <button className={"check"+(done[key]?" done":"")} onClick={e=>{e.stopPropagation();toggleDone(key);}}>
          {done[key]?"✓":""}
        </button>
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
            <span style={{fontWeight:600,fontSize:14,textDecoration:done[key]?"line-through":"none",color:done[key]?T.muted:T.text}}>{ex.name}</span>
            {db && <span className="pill" style={{background:catColor[db.cat]+"22",color:catColor[db.cat]}}>{catLabel[db.cat]}</span>}
          </div>
          <div style={{display:"flex",gap:8,marginTop:4,alignItems:"center"}}>
            <span className="pill pill-g">{ex.sets}</span>
            {ex.note && <span style={{fontSize:12,color:T.muted}}>{ex.note}</span>}
          </div>
        </div>
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          <button onClick={e=>{e.stopPropagation();onTimerOpen();}}
            style={{padding:"5px 10px",background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,cursor:"pointer",fontSize:14,color:T.blue}}>⏱</button>
          <span style={{color:T.muted,fontSize:18,transition:"transform .2s",transform:open?"rotate(90deg)":"none"}}>›</span>
        </div>
      </div>
      {open && (
        <div style={{marginTop:14,paddingTop:14,borderTop:`1px solid ${T.border}`}} onClick={e=>e.stopPropagation()}>
          {db ? <>
            <div style={{marginBottom:10}}>
              <span style={{fontSize:11,color:T.muted,fontWeight:600,textTransform:"uppercase",letterSpacing:".08em"}}>Muscles ciblés</span>
              <p style={{fontSize:13,color:T.soft,marginTop:3}}>{db.muscles}</p>
            </div>
            <div style={{marginBottom:10}}>
              <span style={{fontSize:11,color:T.muted,fontWeight:600,textTransform:"uppercase",letterSpacing:".08em"}}>Comment faire</span>
              <p style={{fontSize:13,color:T.soft,marginTop:3,lineHeight:1.7}}>{db.howto}</p>
            </div>
            <div style={{padding:"10px 14px",background:"rgba(212,245,74,.05)",borderRadius:8,borderLeft:`3px solid ${T.accent}`}}>
              <span style={{fontSize:12,color:T.accent,fontWeight:600}}>💡 Conseil</span>
              <p style={{fontSize:13,color:T.soft,marginTop:2}}>{db.tips}</p>
            </div>
          </> : <p style={{fontSize:13,color:T.muted}}>Effectue cet exercice avec une bonne forme.</p>}
        </div>
      )}
    </div>
  );
}

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
function LoginScreen({users, onLogin, onSignup}) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({name:"",email:"",age:"",weight:"",goal:"",level:"",equipment:""});
  const [err, setErr] = useState("");
  const GOALS = ["Prise de muscle","Perte de poids","Performance","Bien-être général"];
  const LEVELS = ["Débutant","Intermédiaire","Avancé"];
  const EQUIPS = ["Aucun (poids du corps)","Haltères","Salle de sport complète"];
  const f = (k,v) => setForm(p=>({...p,[k]:v}));

  return (
    <div className="fade" style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"32px 16px"}}>
      <div style={{marginBottom:36,textAlign:"center"}}>
        <div style={{fontSize:50,marginBottom:8}}>⚡</div>
        <h1 className="H" style={{fontSize:54,color:T.accent,lineHeight:1}}>FIT COACH AI</h1>
        <p style={{color:T.muted,marginTop:6,fontSize:14}}>Ton coach personnel intelligent</p>
      </div>
      <div className="card" style={{width:"100%",maxWidth:480,padding:28}}>
        <div style={{display:"flex",gap:4,marginBottom:24,background:T.surface,padding:4,borderRadius:10}}>
          {["login","signup"].map(m => (
            <button key={m} onClick={()=>{setMode(m);setErr("");}}
              style={{flex:1,padding:"9px",borderRadius:8,border:"none",cursor:"pointer",fontFamily:"'Outfit',sans-serif",fontWeight:600,fontSize:14,transition:"all .18s",background:mode===m?T.accent:"transparent",color:mode===m?"#07080d":T.muted}}>
              {m==="login"?"Connexion":"Créer un compte"}
            </button>
          ))}
        </div>
        {mode==="login" ? (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div><span className="label">Email</span><input className="input" placeholder="ton@email.com" value={form.email} onChange={e=>f("email",e.target.value)}/></div>
            {err && <p style={{color:T.danger,fontSize:13}}>{err}</p>}
            <button className="btn" onClick={()=>{const u=users.find(u=>u.email.toLowerCase()===form.email.toLowerCase());if(!u){setErr("Aucun compte trouvé.");return;}onLogin(u);}}>Se connecter →</button>
            {users.length>0 && (
              <div style={{marginTop:8}}>
                <p style={{fontSize:12,color:T.muted,marginBottom:10,textAlign:"center"}}>Comptes existants :</p>
                {users.map(u => (
                  <button key={u.id} onClick={()=>onLogin(u)}
                    style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:T.surface,border:`1px solid ${T.border}`,borderRadius:10,cursor:"pointer",textAlign:"left",width:"100%",marginBottom:8}}>
                    <div className="avatar">{u.name[0].toUpperCase()}</div>
                    <div><div style={{fontWeight:600,fontSize:14,color:T.text}}>{u.name}</div><div style={{fontSize:12,color:T.muted}}>{u.goal} · {u.level}</div></div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <div><span className="label">Prénom *</span><input className="input" placeholder="Lucas" value={form.name} onChange={e=>f("name",e.target.value)}/></div>
              <div><span className="label">Email *</span><input className="input" placeholder="ton@email.com" value={form.email} onChange={e=>f("email",e.target.value)}/></div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <div><span className="label">Âge</span><input className="input" type="number" placeholder="25" value={form.age} onChange={e=>f("age",e.target.value)}/></div>
              <div><span className="label">Poids (kg)</span><input className="input" type="number" placeholder="75" value={form.weight} onChange={e=>f("weight",e.target.value)}/></div>
            </div>
            <div><span className="label">Objectif *</span><div style={{display:"flex",flexWrap:"wrap",gap:8}}>{GOALS.map(g=><button key={g} className={"btn-ghost"+(form.goal===g?" sel":"")} onClick={()=>f("goal",g)}>{g}</button>)}</div></div>
            <div><span className="label">Niveau *</span><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{LEVELS.map(l=><button key={l} className={"btn-ghost"+(form.level===l?" sel":"")} onClick={()=>f("level",l)}>{l}</button>)}</div></div>
            <div><span className="label">Équipement *</span><div style={{display:"flex",flexDirection:"column",gap:8}}>{EQUIPS.map(e=><button key={e} className={"btn-ghost"+(form.equipment===e?" sel":"")} onClick={()=>f("equipment",e)}>{e}</button>)}</div></div>
            {err && <p style={{color:T.danger,fontSize:13}}>{err}</p>}
            <button className="btn" onClick={()=>{
              if(!form.name||!form.email||!form.goal||!form.level||!form.equipment){setErr("Remplis tous les champs obligatoires.");return;}
              if(users.find(u=>u.email.toLowerCase()===form.email.toLowerCase())){setErr("Email déjà utilisé.");return;}
              onSignup({...form,id:Date.now(),createdAt:new Date().toLocaleDateString("fr-FR"),done:{},currentWeek:1,history:[],streak:0,nutritionViews:0});
            }} style={{marginTop:4}}>Créer mon compte →</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function Dashboard({user, onLogout, onUpdateUser}) {
  const [tab, setTab] = useState("programme");
  const [timerOpen, setTimerOpen] = useState(false);
  const week = user.currentWeek || 1;
  const program = generateProgram(user, week);
  const cals = calcCalories(user);
  const done = user.done || {};

  const toggleDone = (key) => {
    const newDone = {...done, [key]: !done[key]};
    onUpdateUser({...user, done: newDone});
  };

  const totalExos = program.filter(d=>!d.rest).reduce((acc,d)=>acc+d.exercises.length,0);
  const doneCount = program.filter(d=>!d.rest).reduce((acc,d,di)=>acc+d.exercises.filter((_,ei)=>done[`${di}-${ei}`]).length,0);
  const weekDone = program.filter(d=>!d.rest).filter((d,di)=>d.exercises.every((_,ei)=>done[`${di}-${ei}`])).length;
  const weekTotal = program.filter(d=>!d.rest).length;
  const earnedBadges = BADGES.filter(b=>b.check(user, program));

  const history = user.history || [];
  const chartData = history.slice(-8).map(h=>h.completed);
  const chartPct = history.slice(-8).map(h=>Math.round((h.completed/h.total)*100));

  const advanceWeek = () => {
    const newHistory = [...(user.history||[]), {week, completed: doneCount, total: totalExos, date: new Date().toLocaleDateString("fr-FR")}];
    onUpdateUser({...user, currentWeek: Math.min(week+1, 12), done: {}, history: newHistory, streak: (user.streak||0)+1});
  };

  const tabList = [
    {id:"programme",label:"💪 Programme"},
    {id:"calories",label:"🍎 Calories"},
    {id:"progression",label:"📊 Progression"},
    {id:"badges",label:"🏆 Badges"},
  ];

  const macroBar = (val, max, color, label) => (
    <div style={{marginBottom:10}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
        <span style={{fontSize:13,color:T.soft}}>{label}</span>
        <span style={{fontSize:13,fontWeight:600,color}}>{val}g</span>
      </div>
      <div style={{height:6,background:T.border,borderRadius:3,overflow:"hidden"}}>
        <div style={{height:"100%",width:Math.min((val/max)*100,100)+"%",background:color,borderRadius:3}}/>
      </div>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:T.bg,padding:"24px 16px"}}>
      {timerOpen && <RestTimer onClose={()=>setTimerOpen(false)}/>}
      <div style={{maxWidth:700,margin:"0 auto"}}>

        {/* Header */}
        <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:24}}>
          <div className="avatar">{user.name[0].toUpperCase()}</div>
          <div style={{flex:1}}>
            <h1 className="H" style={{fontSize:26,color:T.accent,lineHeight:1}}>BONJOUR, {user.name.toUpperCase()} ⚡</h1>
            <div style={{display:"flex",gap:6,marginTop:5,flexWrap:"wrap"}}>
              <span className="pill pill-g">{user.goal}</span>
              <span className="pill pill-b">{user.level}</span>
              <span className="pill pill-p">Semaine {week}</span>
              <span className="pill pill-o">{earnedBadges.length}/{BADGES.length} badges</span>
            </div>
          </div>
          <button className="btn-ghost" onClick={onLogout} style={{fontSize:12,padding:"8px 14px"}}>⎋</button>
        </div>

        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:20}}>
          {[
            {label:"Exercices",value:`${doneCount}/${totalExos}`,color:T.accent},
            {label:"Jours faits",value:`${weekDone}/${weekTotal}`,color:T.blue},
            {label:"Streak",value:`${user.streak||0} sem.`,color:T.purple},
          ].map(s=>(
            <div key={s.label} className="card" style={{textAlign:"center",padding:14}}>
              <div className="H" style={{fontSize:24,color:s.color}}>{s.value}</div>
              <div style={{fontSize:11,color:T.muted,marginTop:3}}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Avancer semaine */}
        {doneCount >= Math.floor(totalExos * 0.8) && (
          <div style={{padding:16,background:"rgba(212,245,74,.06)",border:`1px solid ${T.accent}`,borderRadius:14,marginBottom:20,display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>
            <div>
              <div style={{fontWeight:600,color:T.accent,fontSize:15}}>🎉 Semaine {week} presque complète !</div>
              <div style={{color:T.muted,fontSize:13,marginTop:2}}>Passe à la semaine {week+1} pour progresser.</div>
            </div>
            <button onClick={advanceWeek} style={{padding:"10px 18px",background:T.accent,color:"#07080d",border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontFamily:"'Outfit',sans-serif",fontSize:13,flexShrink:0}}>
              Semaine {week+1} →
            </button>
          </div>
        )}

        {/* Tabs */}
        <div style={{display:"flex",gap:4,marginBottom:18,background:T.card,padding:5,borderRadius:12,border:`1px solid ${T.border}`,overflowX:"auto"}}>
          {tabList.map(t=><button key={t.id} className={"tab"+(tab===t.id?" on":"")} onClick={()=>{setTab(t.id);if(t.id==="calories")onUpdateUser({...user,nutritionViews:(user.nutritionViews||0)+1});}}>{t.label}</button>)}
        </div>

        {/* PROGRAMME */}
        {tab==="programme" && (
          <div className="fade">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <p style={{fontSize:13,color:T.muted}}>Semaine <strong style={{color:T.text}}>{week}</strong> · Programme progressif · Clique ⏱ pour le minuteur de repos</p>
              <button onClick={()=>setTimerOpen(true)} style={{padding:"8px 14px",background:T.surface,border:`1px solid ${T.blue}`,borderRadius:10,cursor:"pointer",color:T.blue,fontSize:13,fontFamily:"'Outfit',sans-serif",fontWeight:600}}>⏱ Repos</button>
            </div>
            {program.map((day,di)=>(
              <div key={di} style={{marginBottom:14}}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                  <span style={{fontSize:20}}>{day.icon}</span>
                  <div style={{flex:1}}>
                    <span className="H" style={{fontSize:17,color:day.rest?T.muted:T.accent}}>{day.day}</span>
                    <span style={{fontSize:13,color:T.muted,marginLeft:8}}>{day.label}</span>
                  </div>
                  <span className={"pill "+(day.rest?"pill-r":"pill-g")}>{day.rest?"Repos":day.exercises.length+" exos"}</span>
                </div>
                {day.exercises.map((ex,ei)=>
                  day.rest
                    ? <div key={ei} style={{padding:"12px 16px",background:T.surface,borderRadius:10,border:`1px solid ${T.border}`,fontSize:14,color:T.muted}}>{ex.name} — <span style={{color:T.soft}}>{ex.note}</span></div>
                    : <ExoCard key={ei} ex={ex} dayIdx={di} exIdx={ei} done={done} toggleDone={toggleDone} onTimerOpen={()=>setTimerOpen(true)}/>
                )}
              </div>
            ))}
          </div>
        )}

        {/* CALORIES */}
        {tab==="calories" && (
          <div className="fade">
            <h2 className="H" style={{fontSize:26,color:T.orange,marginBottom:6}}>PLAN CALORIQUE PERSONNALISÉ</h2>
            <p style={{color:T.muted,fontSize:13,marginBottom:20}}>Calculé pour {user.weight||"70"}kg · {user.age||"25"} ans · {user.level} · {user.goal}</p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:20}}>
              {[
                {label:"Métabolisme de base",value:cals.tdee+" kcal",color:T.muted,sub:"maintenance"},
                {label:"Objectif calorique",value:cals.cal+" kcal",color:T.accent,sub:cals.cal>cals.tdee?"surplus +"+( cals.cal-cals.tdee):"déficit -"+(cals.tdee-cals.cal)},
              ].map(c=>(
                <div key={c.label} className="card" style={{padding:16,textAlign:"center"}}>
                  <div className="H" style={{fontSize:26,color:c.color}}>{c.value}</div>
                  <div style={{fontSize:12,color:T.muted,marginTop:3}}>{c.label}</div>
                  <div style={{fontSize:11,color:c.color,marginTop:2}}>{c.sub}</div>
                </div>
              ))}
            </div>
            <div className="card" style={{padding:20,marginBottom:16}}>
              <h3 className="H" style={{fontSize:20,color:T.text,marginBottom:16}}>MACRONUTRIMENTS QUOTIDIENS</h3>
              {macroBar(cals.protein, 250, T.orange, `🥩 Protéines — ${cals.protein}g`)}
              {macroBar(cals.carbs, 400, T.blue, `🍚 Glucides — ${cals.carbs}g`)}
              {macroBar(cals.fat, 120, T.purple, `🥑 Lipides — ${cals.fat}g`)}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {[
                {emoji:"🌅",t:"Petit-déjeuner",kcal:Math.round(cals.cal*.25),desc:"Avoine, œufs, fruits, café"},
                {emoji:"☀️",t:"Déjeuner",kcal:Math.round(cals.cal*.35),desc:"Protéines, glucides complexes, légumes"},
                {emoji:"🌙",t:"Dîner",kcal:Math.round(cals.cal*.30),desc:"Protéines, légumes, peu de glucides"},
                {emoji:"🍎",t:"Collation",kcal:Math.round(cals.cal*.10),desc:"Fruits, fromage blanc, noix"},
              ].map(r=>(
                <div key={r.t} style={{padding:14,background:T.surface,borderRadius:12,border:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div><span style={{fontSize:18,marginRight:8}}>{r.emoji}</span><span style={{fontWeight:600,fontSize:14}}>{r.t}</span><div style={{fontSize:12,color:T.muted,marginTop:2}}>{r.desc}</div></div>
                  <span className="pill pill-o">{r.kcal} kcal</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROGRESSION */}
        {tab==="progression" && (
          <div className="fade">
            <h2 className="H" style={{fontSize:26,color:T.blue,marginBottom:18}}>GRAPHIQUES DE PROGRESSION</h2>
            {history.length >= 2 ? (
              <>
                <div className="card" style={{padding:20,marginBottom:16}}>
                  <MiniChart data={chartData} color={T.accent} label="Exercices complétés par semaine"/>
                  <MiniChart data={chartPct} color={T.blue} label="% de complétion par semaine"/>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
                  {[
                    {label:"Semaines totales",value:history.length,color:T.accent},
                    {label:"Meilleure semaine",value:Math.max(...chartData),color:T.orange},
                    {label:"Moy. complétion",value:Math.round(chartPct.reduce((a,b)=>a+b,0)/chartPct.length)+"%",color:T.blue},
                  ].map(s=>(
                    <div key={s.label} className="card" style={{padding:14,textAlign:"center"}}>
                      <div className="H" style={{fontSize:24,color:s.color}}>{s.value}</div>
                      <div style={{fontSize:11,color:T.muted,marginTop:3,lineHeight:1.3}}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <div className="card" style={{padding:18}}>
                  <h3 className="H" style={{fontSize:18,color:T.text,marginBottom:14}}>HISTORIQUE DES SEMAINES</h3>
                  {[...history].reverse().map((h,i)=>(
                    <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${T.border}`}}>
                      <div><span style={{fontWeight:600,fontSize:14}}>Semaine {h.week}</span><span style={{color:T.muted,fontSize:12,marginLeft:8}}>{h.date}</span></div>
                      <div style={{display:"flex",gap:8,alignItems:"center"}}>
                        <span style={{fontSize:13,color:T.soft}}>{h.completed}/{h.total} exos</span>
                        <span className="pill" style={{background:Math.round(h.completed/h.total*100)>=80?"rgba(212,245,74,.12)":"rgba(77,184,255,.12)",color:Math.round(h.completed/h.total*100)>=80?T.accent:T.blue}}>
                          {Math.round(h.completed/h.total*100)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{textAlign:"center",padding:"60px 20px"}}>
                <div style={{fontSize:52,marginBottom:16}}>📊</div>
                <h3 className="H" style={{fontSize:24,color:T.muted,marginBottom:8}}>PAS ENCORE DE DONNÉES</h3>
                <p style={{color:T.muted,fontSize:14}}>Complète ta première semaine et avance à la semaine 2 pour voir tes graphiques de progression.</p>
              </div>
            )}
          </div>
        )}

        {/* BADGES */}
        {tab==="badges" && (
          <div className="fade">
            <h2 className="H" style={{fontSize:26,color:T.accent,marginBottom:6}}>TES BADGES</h2>
            <p style={{color:T.muted,fontSize:13,marginBottom:20}}>{earnedBadges.length} badge{earnedBadges.length>1?"s":""} débloqué{earnedBadges.length>1?"s":""} sur {BADGES.length}</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:12}}>
              {BADGES.map(b=>{
                const earned = b.check(user, program);
                return (
                  <div key={b.id} style={{padding:18,background:earned?"rgba(212,245,74,.05)":T.surface,border:`1px solid ${earned?T.accent:T.border}`,borderRadius:14,transition:"all .2s"}}>
                    <div style={{fontSize:36,marginBottom:8,filter:earned?"none":"grayscale(1)",opacity:earned?1:.3,transition:"all .3s"}}>{b.icon}</div>
                    <div style={{fontWeight:700,fontSize:14,color:earned?T.accent:T.muted,marginBottom:4}}>{b.name}</div>
                    <div style={{fontSize:12,color:T.muted,lineHeight:1.5}}>{b.desc}</div>
                    {earned && <div style={{marginTop:8,fontSize:11,color:T.accent,fontWeight:600}}>✓ DÉBLOQUÉ</div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ─── ROOT ────────────────────────────────────────────────────────────────────
export default function App() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(()=>{
    (async()=>{
      try{
        const r = await window.storage.get("fc_users");
        if(r?.value) setUsers(JSON.parse(r.value));
        const cu = await window.storage.get("fc_current");
        if(cu?.value) setCurrentUser(JSON.parse(cu.value));
      }catch{}
    })();
  },[]);

  const saveUsers = async (u) => { try{await window.storage.set("fc_users",JSON.stringify(u));}catch{} setUsers(u); };
  const saveCurrent = async (u) => { try{await window.storage.set("fc_current",JSON.stringify(u));}catch{} setCurrentUser(u); };

  const handleSignup = async (nu) => { const up=[...users,nu]; await saveUsers(up); await saveCurrent(nu); };
  const handleLogin = async (u) => { await saveCurrent(u); };
  const handleLogout = async () => { try{await window.storage.delete("fc_current");}catch{} setCurrentUser(null); };
  const handleUpdate = async (u) => { const up=users.map(x=>x.id===u.id?u:x); await saveUsers(up); await saveCurrent(u); };

  return (
    <>
      <style>{css}</style>
      {currentUser
        ? <Dashboard user={currentUser} onLogout={handleLogout} onUpdateUser={handleUpdate}/>
        : <LoginScreen users={users} onLogin={handleLogin} onSignup={handleSignup}/>
      }
    </>
  );
}
