// ══ THEORY ══
const NOTES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const ENH={'C#':'Db','D#':'Eb','F#':'Gb','G#':'Ab','A#':'Bb'};
const n2m=(n,o)=>(o+1)*12+NOTES.indexOf(n);
const m2n=m=>({name:NOTES[m%12],oct:Math.floor(m/12)-1});
const mFreq=m=>(440*Math.pow(2,(m-69)/12)).toFixed(1);

const CHORD_TYPES={
  '메이저':{iv:[0,4,7],s:''},  '마이너':{iv:[0,3,7],s:'m'},
  '7':     {iv:[0,4,7,10],s:'7'},'m7':{iv:[0,3,7,10],s:'m7'},
  'maj7':  {iv:[0,4,7,11],s:'maj7'},'sus2':{iv:[0,2,7],s:'sus2'},
  'sus4':  {iv:[0,5,7],s:'sus4'},  'dim':{iv:[0,3,6],s:'dim'},
  'aug':   {iv:[0,4,8],s:'aug'},   '6':{iv:[0,4,7,9],s:'6'},
};
const SCALE_TYPES={
  '메이저':          [0,2,4,5,7,9,11],
  '내추럴 마이너':   [0,2,3,5,7,8,10],
  '펜타 메이저':     [0,2,4,7,9],
  '펜타 마이너':     [0,3,5,7,10],
  '블루스':          [0,3,5,6,7,10],
  '도리안':          [0,2,3,5,7,9,10],
  '믹솔리디안':      [0,2,4,5,7,9,10],
  '하모닉 마이너':   [0,2,3,5,7,8,11],
};
const PROGRESSIONS={
  'I–V–vi–IV':  {deg:[1,5,-6,4],name:'팝 진행'},
  'I–IV–V':     {deg:[1,4,5],name:'블루스'},
  'I–vi–IV–V':  {deg:[1,-6,4,5],name:'50s 팝'},
  'ii–V–I':     {deg:[-2,5,1],name:'재즈'},
  'Canon':      {deg:[1,5,-6,-3,4,1,4,5],name:'캐논 진행'},
  'vi–IV–I–V':  {deg:[-6,4,1,5],name:'vi–IV–I–V'},
};
const MAJOR_CHORD=['','메이저','마이너','마이너','메이저','메이저','마이너','dim'];
const ROMAN=['','I','II','III','IV','V','VI','VII'];

// ══ INSTRUMENTS ══
const INSTRUMENTS = {
  'guitar6': {
    label: '🎸 6현 기타',
    strings: [
      {label:'E₂',open:n2m('E',2)},{label:'A₂',open:n2m('A',2)},
      {label:'D₃',open:n2m('D',3)},{label:'G₃',open:n2m('G',3)},
      {label:'B₃',open:n2m('B',3)},{label:'E₄',open:n2m('E',4)},
    ],
    defaultFrets: 15,
  },
  'guitar5': {
    label: '🎸 5현 기타',
    strings: [
      {label:'B₁',open:n2m('B',1)},{label:'E₂',open:n2m('E',2)},
      {label:'A₂',open:n2m('A',2)},{label:'D₃',open:n2m('D',3)},
      {label:'G₃',open:n2m('G',3)},
    ],
    defaultFrets: 15,
  },
  'bass4': {
    label: '🎸 4현 베이스',
    strings: [
      {label:'E₁',open:n2m('E',1)},{label:'A₁',open:n2m('A',1)},
      {label:'D₂',open:n2m('D',2)},{label:'G₂',open:n2m('G',2)},
    ],
    defaultFrets: 20,
  },
  'bass5': {
    label: '🎸 5현 베이스',
    strings: [
      {label:'B₀',open:n2m('B',0)},{label:'E₁',open:n2m('E',1)},
      {label:'A₁',open:n2m('A',1)},{label:'D₂',open:n2m('D',2)},
      {label:'G₂',open:n2m('G',2)},
    ],
    defaultFrets: 20,
  },
};

let curInst = 'guitar6';
let STRINGS = INSTRUMENTS[curInst].strings;

function setInstrument(key) {
  curInst = key;
  STRINGS = INSTRUMENTS[key].strings;
  numFrets = INSTRUMENTS[key].defaultFrets;
  document.getElementById('fr-sl').value = numFrets;
  document.getElementById('fr-v').textContent = numFrets;
  document.querySelectorAll('.inst-chip').forEach(c =>
    c.classList.toggle('on', c.dataset.inst === key));
  // Rebuild all pianos
  if(INITED.note) buildPiano('piano-note',(m)=>{selMidi=m;playPiano(m);renderNote();updateNoteInfo();
    const k=document.querySelector(`#piano-note .wk[data-midi="${m}"],#piano-note .bk[data-midi="${m}"]`);
    if(k)k.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});});
  if(INITED.chord) buildPiano('piano-chord',(m)=>{playPiano(m);flashKey('piano-chord',m);});
  if(INITED.scale) buildPiano('piano-scale',(m)=>{playPiano(m);flashKey('piano-scale',m);});
  if(INITED.prog)  buildPiano('piano-prog',(m)=>{playPiano(m);flashKey('piano-prog',m);});
  // Rebuild all fretboards
  rebuildAllFretboards();
  // Re-render highlights
  if(INITED.note)  renderNote();
  if(INITED.chord) renderChord();
  if(INITED.scale) renderScale();
  if(INITED.prog&&progActive>=0) renderProgChord(getProgChords()[progActive]);
}
const P_START_DEFAULT=n2m('C',2),P_END_DEFAULT=n2m('C',6);
const BK={1:true,3:true,6:true,8:true,10:true};
const BO={1:.58,3:.6,6:.57,8:.58,10:.6};

function getPianoRange(){
  // Bass instruments start lower
  if(curInst==='bass4'||curInst==='bass5')
    return {start:n2m('B',0),end:n2m('C',4)};
  if(curInst==='guitar5')
    return {start:n2m('B',1),end:n2m('C',6)};
  return {start:P_START_DEFAULT,end:P_END_DEFAULT};
}

// ══ STATE ══
let showAll=false,showLbl=true,numFrets=15;
let selMidi=n2m('A',4);
let chordRoot='A',chordType='마이너';
let scaleRoot='A',scaleType='펜타 마이너';
let progKey='C',progPreset='I–V–vi–IV',progActive=-1,progLooping=false,progTimer=null;

// ══ AUDIO ══
let actx=null;
function getCtx(){
  if(!actx)actx=new(window.AudioContext||window.webkitAudioContext)();
  if(actx.state==='suspended')actx.resume();
  return actx;
}
function getBus(ctx){
  if(ctx._bus)return ctx._bus;
  const c=ctx.createDynamicsCompressor();
  c.threshold.value=-6;c.knee.value=3;c.ratio.value=20;
  c.attack.value=.001;c.release.value=.1;
  c.connect(ctx.destination);ctx._bus=c;return c;
}
const mf=m=>440*Math.pow(2,(m-69)/12);
function playPiano(midi){
  try{
    const ctx=getCtx(),bus=getBus(ctx),f=mf(midi),t=ctx.currentTime;
    const ring=3.5-Math.max(0,(midi-36)/36)*1.8;
    const env=ctx.createGain();
    env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.32,t+.012);
    env.gain.setTargetAtTime(.18,t+.07,.18);env.gain.setTargetAtTime(.0001,t+ring*.5,ring*.55);
    env.connect(bus);
    const lp=ctx.createBiquadFilter();lp.type='lowpass';
    lp.frequency.value=Math.min(5000,f*7);lp.Q.value=.4;lp.connect(env);
    [[1,1,'triangle'],[2,.16,'sine'],[3,.07,'sine'],[4,.025,'sine']].forEach(([r,a,tp])=>{
      const pf=f*r;if(pf>16000)return;
      const o=ctx.createOscillator();o.type=tp;o.frequency.value=pf;
      const g=ctx.createGain();const pr=ring/(1+r*.4);
      g.gain.setValueAtTime(a,t);g.gain.setTargetAtTime(.0001,t+pr*.1,pr*.4);
      o.connect(g);g.connect(lp);o.start(t);o.stop(t+ring+.4);
    });
  }catch(e){}
}
function pluckDots(midi){
  // 보이는 모든 지판의 해당 midi dot에 pluck 애니메이션
  document.querySelectorAll(`.ndot[data-midi="${midi}"]`).forEach(d=>{
    if(!d.classList.contains('vis')&&!d.classList.contains('act')&&
       !d.classList.contains('gn')&&!d.classList.contains('grt')) return;
    d.classList.remove('pluck');
    // force reflow so animation restarts even on rapid taps
    void d.offsetWidth;
    d.classList.add('pluck');
    d.addEventListener('animationend',()=>d.classList.remove('pluck'),{once:true});
  });
}
function playGuitar(midi){
  pluckDots(midi);
  try{
    const ctx=getCtx(),bus=getBus(ctx),f=mf(midi),t=ctx.currentTime,sr=ctx.sampleRate;
    const N=Math.round(sr/f),dur=Math.min(4,2.5+80/f),len=Math.floor(sr*dur);
    const ring=new Float32Array(N);let s=0;
    for(let i=0;i<N;i++){s=.5*((Math.random()*2-1)+s);ring[i]=s;}
    const ob=ctx.createBuffer(1,len,sr),od=ob.getChannelData(0);
    const fb=.997-f/32000;let ptr=0;
    for(let i=0;i<len;i++){const nx=(ptr+1)%N;od[i]=ring[ptr];ring[ptr]=fb*.5*(ring[ptr]+ring[nx]);ptr=nx;}
    const src=ctx.createBufferSource();src.buffer=ob;
    const warm=ctx.createBiquadFilter();warm.type='peaking';warm.frequency.value=220;warm.gain.value=4;warm.Q.value=1;
    const cut=ctx.createBiquadFilter();cut.type='lowpass';cut.frequency.value=Math.min(4500,f*6);cut.Q.value=.5;
    const gain=ctx.createGain();gain.gain.setValueAtTime(.5+Math.max(0,(60-midi)*.004),t);
    gain.gain.setTargetAtTime(.0001,t+dur*.1,dur*.5);
    src.connect(warm);warm.connect(cut);cut.connect(gain);gain.connect(bus);
    src.start(t);src.stop(t+dur+.1);
  }catch(e){}
}

// ══ PIANO BUILDER ══
function buildPiano(id,onKey){
  const el=document.getElementById(id);el.innerHTML='';
  const{start,end}=getPianoRange();
  for(let m=start;m<=end;m++){
    const {name,oct}=m2n(m);const pos=m%12;
    if(!BK[pos]){
      const k=document.createElement('div');k.className='wk';k.dataset.midi=m;
      k.innerHTML=`<span class="kl">${name}${oct}</span>`;
      k.addEventListener('pointerdown',e=>{e.preventDefault();onKey(m,'piano');});
      el.appendChild(k);
    }
  }
  let whiteIdx=-1;
  for(let m=start;m<=end;m++){
    const pos=m%12;if(!BK[pos]){whiteIdx++;continue;}
    const {name,oct}=m2n(m);
    const left=(whiteIdx+BO[pos])*38+7+14;
    const k=document.createElement('div');k.className='bk';k.dataset.midi=m;
    k.style.left=left+'px';
    k.innerHTML=`<span class="kl">${name}${oct}</span>`;
    k.addEventListener('pointerdown',e=>{e.preventDefault();onKey(m,'piano');});
    el.appendChild(k);
  }
}

// ══ FRETBOARD BUILDER ══
function buildFretboard(fbId,fmId,onCell){
  const board=document.getElementById(fbId),marks=document.getElementById(fmId);
  board.innerHTML='';marks.innerHTML='';
  const om=document.createElement('div');om.className='fm om';
  om.innerHTML='<span style="font-size:.48rem">개방</span>';marks.appendChild(om);
  const MARK=new Set([3,5,7,9,12,15,17,19,21,24]),DBL=new Set([12,24]);
  for(let f=1;f<=numFrets;f++){
    const mc=document.createElement('div');mc.className='fm';
    if(DBL.has(f))mc.innerHTML=`<div style="display:flex;gap:2px"><div class="fdot"></div><div class="fdot"></div></div><span>${f}</span>`;
    else if(MARK.has(f))mc.innerHTML=`<div class="fdot"></div><span>${f}</span>`;
    else mc.innerHTML=`<span>${f}</span>`;
    marks.appendChild(mc);
  }
  [...STRINGS].reverse().forEach(str=>{
    const si=STRINGS.indexOf(str),thick=1+((STRINGS.length-1-si)/STRINGS.length)*2.8;
    const row=document.createElement('div');row.className='str-row';
    const nm=document.createElement('div');nm.className='sname';nm.textContent=str.label;row.appendChild(nm);
    const line=document.createElement('div');line.className='str-line';
    line.style.cssText=`height:${thick}px;background:linear-gradient(to right,#6a5020,var(--str),#6a5020)`;
    row.appendChild(line);
    const oc=document.createElement('div');oc.className='fc oc';oc.dataset.midi=str.open;
    oc.addEventListener('pointerdown',e=>{e.preventDefault();onCell(str.open,'guitar');});
    oc.appendChild(mkDot(str.open));row.appendChild(oc);
    for(let f=1;f<=numFrets;f++){
      const midi=str.open+f;
      const cell=document.createElement('div');cell.className='fc';cell.dataset.midi=midi;
      cell.addEventListener('pointerdown',e=>{e.preventDefault();onCell(midi,'guitar');});
      cell.appendChild(mkDot(midi));row.appendChild(cell);
    }
    board.appendChild(row);
  });
}
function mkDot(midi){
  const {name}=m2n(midi);
  const d=document.createElement('div');d.className='ndot';d.dataset.midi=midi;
  if(showLbl)d.textContent=name;return d;
}

// ══════════════════════════
//  NOTE PAGE
// ══════════════════════════
function initNote(){
  buildPiano('piano-note',(m,src)=>{selMidi=m;playPiano(m);renderNote();updateNoteInfo();});
  buildFretboard('fb-note','fm-note',(m,src)=>{
    selMidi=m;playGuitar(m);renderNote();updateNoteInfo();
    const k=document.querySelector(`#piano-note .wk[data-midi="${m}"],#piano-note .bk[data-midi="${m}"]`);
    if(k)k.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
  });
  selMidi=n2m('A',4);renderNote();updateNoteInfo();
  setTimeout(()=>{
    const k=document.querySelector(`#piano-note .wk[data-midi="${selMidi}"]`);
    if(k)k.scrollIntoView({inline:'center',block:'nearest'});
  },80);
}
function renderNote(){
  const sn=selMidi!==null?m2n(selMidi).name:null;
  document.querySelectorAll('#piano-note .wk,#piano-note .bk').forEach(k=>{
    k.classList.remove('act','hl','rt');
    if(+k.dataset.midi===selMidi)k.classList.add('act');
  });
  document.querySelectorAll('#fb-note .ndot').forEach(d=>{
    const m=+d.dataset.midi,{name}=m2n(m);
    d.textContent=showLbl?name:'';d.className='ndot';
    if(selMidi!==null){
      if(m===selMidi)d.classList.add('act','vis');
      else if(name===sn)d.classList.add('same','vis');
      else if(showAll)d.classList.add('neut','vis');
    }else if(showAll)d.classList.add('neut','vis');
  });
}
function updateNoteInfo(){
  if(selMidi===null)return;
  const {name,oct}=m2n(selMidi);
  document.getElementById('n-name').textContent=name;
  document.getElementById('n-oct').textContent='옥타브'+oct;
  const enh=ENH[name];
  let h=`<span class="pill pill-f">${mFreq(selMidi)} Hz</span>`;
  if(enh)h+=`<span class="pill pill-e">= ${enh}${oct}</span>`;
  let cnt=0;document.querySelectorAll('#fb-note .ndot.act,#fb-note .ndot.same').forEach(()=>cnt++);
  h+=`<span class="pill pill-p">기타 ${cnt}곳</span>`;
  document.getElementById('n-pills').innerHTML=h;
}

// ══════════════════════════
//  CHORD PAGE
// ══════════════════════════
function getChordPCs(root,type){
  const ri=NOTES.indexOf(root);
  return CHORD_TYPES[type].iv.map(iv=>(ri+iv)%12);
}
function initChordPage(){
  const rEl=document.getElementById('chord-roots');
  NOTES.forEach(n=>{
    const b=document.createElement('button');b.className='chip rt';b.textContent=n;
    if(n===chordRoot)b.classList.add('on');
    b.addEventListener('pointerdown',e=>{e.preventDefault();
      chordRoot=n;document.querySelectorAll('#chord-roots .chip').forEach(x=>x.classList.remove('on'));
      b.classList.add('on');renderChord();
    });rEl.appendChild(b);
  });
  const tEl=document.getElementById('chord-types');
  Object.keys(CHORD_TYPES).forEach(t=>{
    const b=document.createElement('button');b.className='chip';b.textContent=t;
    if(t===chordType)b.classList.add('on');
    b.addEventListener('pointerdown',e=>{e.preventDefault();
      chordType=t;document.querySelectorAll('#chord-types .chip').forEach(x=>x.classList.remove('on'));
      b.classList.add('on');renderChord();
    });tEl.appendChild(b);
  });
  buildPiano('piano-chord',(m,src)=>{playPiano(m);flashKey('piano-chord',m);});
  buildFretboard('fb-chord','fm-chord',(m,src)=>{playGuitar(m);});
  renderChord();
}
function flashKey(pianoId,midi){
  const k=document.querySelector(`#${pianoId} .wk[data-midi="${midi}"],#${pianoId} .bk[data-midi="${midi}"]`);
  if(!k)return;k.classList.add('act');setTimeout(()=>k.classList.remove('act'),300);
}
function renderChord(){
  const {iv,s}=CHORD_TYPES[chordType];
  const ri=NOTES.indexOf(chordRoot);
  const pcs=new Set(iv.map(x=>(ri+x)%12));
  const rootPC=ri%12;
  document.getElementById('ch-name').textContent=chordRoot+s;
  const names=iv.map(x=>NOTES[(ri+x)%12]);
  document.getElementById('ch-notes').innerHTML=
    names.map((n,i)=>`<span class="cnote${i===0?' rt':''}">${n}</span>`).join('');
  // piano
  document.querySelectorAll('#piano-chord .wk,#piano-chord .bk').forEach(k=>{
    const pc=+k.dataset.midi%12;k.classList.remove('act','hl','rt');
    if(pc===rootPC)k.classList.add('rt');
    else if(pcs.has(pc))k.classList.add('hl');
  });
  // fretboard
  document.querySelectorAll('#fb-chord .ndot').forEach(d=>{
    const pc=+d.dataset.midi%12;const{name}=m2n(+d.dataset.midi);
    d.textContent=showLbl?name:'';d.className='ndot';
    if(pc===rootPC)d.classList.add('grt','vis');
    else if(pcs.has(pc))d.classList.add('gn','vis');
  });
  const rm=n2m(chordRoot,3);
  setTimeout(()=>{
    const rk=document.querySelector(`#piano-chord .wk[data-midi="${rm}"],#piano-chord .bk[data-midi="${rm}"]`);
    if(rk)rk.scrollIntoView({inline:'center',block:'nearest'});
  },50);
}
function playChordArp(){
  const{iv}=CHORD_TYPES[chordType];const ri=NOTES.indexOf(chordRoot);
  iv.forEach((x,i)=>{const m=n2m(chordRoot,3)+x;setTimeout(()=>{playPiano(m);flashKey('piano-chord',m);},i*120);});
}
function playChordBlock(){
  const{iv}=CHORD_TYPES[chordType];const ri=NOTES.indexOf(chordRoot);
  iv.forEach(x=>{playPiano(n2m(chordRoot,3)+x);});
}

// ══════════════════════════
//  SCALE PAGE
// ══════════════════════════
function initScalePage(){
  const rEl=document.getElementById('scale-roots');
  NOTES.forEach(n=>{
    const b=document.createElement('button');b.className='chip rt';b.textContent=n;
    if(n===scaleRoot)b.classList.add('on');
    b.addEventListener('pointerdown',e=>{e.preventDefault();
      scaleRoot=n;document.querySelectorAll('#scale-roots .chip').forEach(x=>x.classList.remove('on'));
      b.classList.add('on');renderScale();
    });rEl.appendChild(b);
  });
  const tEl=document.getElementById('scale-types');
  Object.keys(SCALE_TYPES).forEach(t=>{
    const b=document.createElement('button');b.className='chip';b.textContent=t;
    if(t===scaleType)b.classList.add('on');
    b.addEventListener('pointerdown',e=>{e.preventDefault();
      scaleType=t;document.querySelectorAll('#scale-types .chip').forEach(x=>x.classList.remove('on'));
      b.classList.add('on');renderScale();
    });tEl.appendChild(b);
  });
  buildPiano('piano-scale',(m)=>{playPiano(m);flashKey('piano-scale',m);});
  buildFretboard('fb-scale','fm-scale',(m)=>{playGuitar(m);});
  renderScale();
}
function renderScale(){
  const ivs=SCALE_TYPES[scaleType];
  const ri=NOTES.indexOf(scaleRoot);
  const pcs=new Set(ivs.map(x=>(ri+x)%12));
  const rootPC=ri%12;
  document.getElementById('sc-name').textContent=`${scaleRoot} ${scaleType}`;
  const names=ivs.map(x=>NOTES[(ri+x)%12]);
  // show root→...→root(8va)
  document.getElementById('sc-notes').innerHTML=
    [`<span class="cnote rt">${scaleRoot}</span>`,
     ...names.slice(1).map(n=>`<span class="cnote">${n}</span>`),
     `<span class="cnote rt">${scaleRoot}</span>`
    ].join('→');
  document.querySelectorAll('#piano-scale .wk,#piano-scale .bk').forEach(k=>{
    const pc=+k.dataset.midi%12;k.classList.remove('act','hl','rt');
    if(pc===rootPC)k.classList.add('rt');else if(pcs.has(pc))k.classList.add('hl');
  });
  document.querySelectorAll('#fb-scale .ndot').forEach(d=>{
    const pc=+d.dataset.midi%12;const{name}=m2n(+d.dataset.midi);
    d.textContent=showLbl?name:'';d.className='ndot';
    if(pc===rootPC)d.classList.add('grt','vis');
    else if(pcs.has(pc))d.classList.add('gn','vis');
  });
  const rm=n2m(scaleRoot,3);
  setTimeout(()=>{
    const rk=document.querySelector(`#piano-scale .wk[data-midi="${rm}"],#piano-scale .bk[data-midi="${rm}"]`);
    if(rk)rk.scrollIntoView({inline:'center',block:'nearest'});
  },50);
}
function flashFretDot(midi){ pluckDots(midi); }
function playScaleAsc(inst='piano'){
  const ivs=SCALE_TYPES[scaleType];
  // root → all scale notes → root one octave up
  const full=[...ivs, 12]; // 12 = 옥타브 위 근음
  full.forEach((x,i)=>{
    const m=n2m(scaleRoot,3)+x;
    setTimeout(()=>{
      if(inst==='piano'){playPiano(m);flashKey('piano-scale',m);}
      else{playGuitar(m);flashFretDot(m);}
    },i*300);
  });
}
function playScaleDesc(inst='piano'){
  const ivs=SCALE_TYPES[scaleType];
  // 옥타브 위 근음 → 내려서 → 근음
  const full=[12,...[...ivs].reverse()];
  full.forEach((x,i)=>{
    const m=n2m(scaleRoot,3)+x;
    setTimeout(()=>{
      if(inst==='piano'){playPiano(m);flashKey('piano-scale',m);}
      else{playGuitar(m);flashFretDot(m);}
    },i*300);
  });
}

// ══════════════════════════
//  PROGRESSION PAGE
// ══════════════════════════
function getMajorScale(root){
  const ri=NOTES.indexOf(root);
  return [0,2,4,5,7,9,11].map(iv=>NOTES[(ri+iv)%12]);
}
function getProgChords(){
  const{deg}=PROGRESSIONS[progPreset];
  const scale=getMajorScale(progKey);
  return deg.map(d=>{
    const abs=Math.abs(d)-1;
    const rn=scale[abs];
    const type=d<0?'마이너':MAJOR_CHORD[Math.abs(d)]||'메이저';
    return{rn,type,d};
  });
}
function initProgPage(){
  const kEl=document.getElementById('prog-keys');
  NOTES.forEach(n=>{
    const b=document.createElement('button');b.className='chip rt';b.textContent=n;
    if(n===progKey)b.classList.add('on');
    b.addEventListener('pointerdown',e=>{e.preventDefault();
      progKey=n;document.querySelectorAll('#prog-keys .chip').forEach(x=>x.classList.remove('on'));
      b.classList.add('on');renderProg();
    });kEl.appendChild(b);
  });
  const pEl=document.getElementById('prog-presets');
  Object.keys(PROGRESSIONS).forEach(k=>{
    const{name}=PROGRESSIONS[k];
    const b=document.createElement('button');b.className='chip';b.textContent=name;
    if(k===progPreset)b.classList.add('on');
    b.addEventListener('pointerdown',e=>{e.preventDefault();
      progPreset=k;document.querySelectorAll('#prog-presets .chip').forEach(x=>x.classList.remove('on'));
      b.classList.add('on');renderProg();
    });pEl.appendChild(b);
  });
  buildPiano('piano-prog',(m)=>{playPiano(m);flashKey('piano-prog',m);});
  buildFretboard('fb-prog','fm-prog',(m)=>{playGuitar(m);});
  renderProg();
}
function renderProg(){
  const chords=getProgChords();
  const cont=document.getElementById('prog-cards');cont.innerHTML='';
  chords.forEach((ch,i)=>{
    const{iv,s}=CHORD_TYPES[ch.type];
    const abs=Math.abs(ch.d);
    const roman=ch.d<0?ROMAN[abs].toLowerCase():ROMAN[abs];
    const card=document.createElement('div');card.className='pcard';
    if(i===progActive)card.classList.add('on');
    card.innerHTML=`<div class="pn">${i+1}</div><div class="pc">${ch.rn}${s}</div><div class="pr">${roman}</div>`;
    card.addEventListener('pointerdown',e=>{e.preventDefault();selectProgChord(i);});
    cont.appendChild(card);
  });
  if(progActive>=0&&progActive<chords.length)renderProgChord(chords[progActive]);
}
function selectProgChord(idx){
  progActive=idx;
  const chords=getProgChords();const ch=chords[idx];
  renderProg();renderProgChord(ch);
  const{iv,s}=CHORD_TYPES[ch.type];
  document.getElementById('prog-info').innerHTML=
    `<span class="nm-big" style="font-size:1.1rem">${ch.rn}${s}</span>
     <div class="pills">${iv.map((x,i)=>`<span class="cnote${i===0?' rt':''}">${NOTES[(NOTES.indexOf(ch.rn)+x)%12]}</span>`).join('')}</div>`;
  // arpeggio
  iv.forEach((x,i)=>{const m=n2m(ch.rn,3)+x;setTimeout(()=>{playPiano(m);flashKey('piano-prog',m);},i*100);});
}
function renderProgChord(ch){
  const{iv}=CHORD_TYPES[ch.type];
  const ri=NOTES.indexOf(ch.rn);
  const pcs=new Set(iv.map(x=>(ri+x)%12));
  const rootPC=ri%12;
  document.querySelectorAll('#piano-prog .wk,#piano-prog .bk').forEach(k=>{
    const pc=+k.dataset.midi%12;k.classList.remove('act','hl','rt');
    if(pc===rootPC)k.classList.add('rt');else if(pcs.has(pc))k.classList.add('hl');
  });
  document.querySelectorAll('#fb-prog .ndot').forEach(d=>{
    const pc=+d.dataset.midi%12;const{name}=m2n(+d.dataset.midi);
    d.textContent=showLbl?name:'';d.className='ndot';
    if(pc===rootPC)d.classList.add('grt','vis');else if(pcs.has(pc))d.classList.add('gn','vis');
  });
  const rm=n2m(ch.rn,3);
  setTimeout(()=>{
    const rk=document.querySelector(`#piano-prog .wk[data-midi="${rm}"],#piano-prog .bk[data-midi="${rm}"]`);
    if(rk)rk.scrollIntoView({inline:'center',block:'nearest'});
  },50);
}
function playProgAll(){
  if(progTimer)clearTimeout(progTimer);
  const chords=getProgChords();let i=0;
  function next(){
    if(i>=chords.length){if(progLooping){i=0;progTimer=setTimeout(next,700);}return;}
    selectProgChord(i);i++;progTimer=setTimeout(next,1600);
  }
  progActive=0;next();
}
function toggleLoop(){
  progLooping=!progLooping;
  document.getElementById('loop-btn').classList.toggle('on',progLooping);
}

// ══ NAV ══
const PAGES=['note','chord','scale','prog'];
const INITED={};
function showPage(id){
  PAGES.forEach((p,pi)=>{
    document.getElementById('page-'+p).classList.toggle('on',p===id);
    document.querySelectorAll('.nav-tab')[pi].classList.toggle('on',p===id);
  });
  if(!INITED[id]){INITED[id]=true;
    if(id==='note')initNote();
    if(id==='chord')initChordPage();
    if(id==='scale')initScalePage();
    if(id==='prog')initProgPage();
  }
}

// ══ NOTE PAGE CONTROLS ══
function toggleAll(){showAll=!showAll;document.getElementById('btn-all').classList.toggle('on',showAll);renderNote();}
function toggleLbl(){
  showLbl=!showLbl;document.getElementById('btn-lbl').classList.toggle('on',showLbl);
  document.querySelectorAll('.ndot').forEach(d=>{
    const{name}=m2n(+d.dataset.midi);d.textContent=showLbl?name:'';
  });
}

function rebuildAllFretboards(){
  document.getElementById('fr-sl').value = numFrets;
  document.getElementById('fr-v').textContent = numFrets;
  PAGES.forEach(p=>{
    if(!INITED[p])return;
    const fbId='fb-'+p,fmId='fm-'+p;
    if(!document.getElementById(fbId))return;
    if(p==='note'){
      buildFretboard(fbId,fmId,(m)=>{selMidi=m;playGuitar(m);renderNote();updateNoteInfo();
        const k=document.querySelector(`#piano-note .wk[data-midi="${m}"],#piano-note .bk[data-midi="${m}"]`);
        if(k)k.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});});
      renderNote();
    } else if(p==='chord'){buildFretboard(fbId,fmId,(m)=>{playGuitar(m);});renderChord();}
    else if(p==='scale'){buildFretboard(fbId,fmId,(m)=>{playGuitar(m);});renderScale();}
    else if(p==='prog'){buildFretboard(fbId,fmId,(m)=>{playGuitar(m);});
      if(progActive>=0)renderProgChord(getProgChords()[progActive]);}
  });
}

function setFrets(v){
  numFrets=+v;
  rebuildAllFretboards();
}

// ══ INIT ══
showPage('note');
