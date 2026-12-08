import React from 'react';
import {AbsoluteFill, Html5Audio, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {audioReady, captions} from './covidCaptions';

const FPS = 30;
const SCENE = 150;
const red = '#ff5c62';
const cyan = '#7ce8df';
const white = '#f3f5f8';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const scenes = [
  {tag: '01 / EL ORIGEN', title: ['¿CÓMO SE', 'PROPAGÓ?'], detail: 'COVID-19  /  UNA HISTORIA GLOBAL', accent: red},
  {tag: '02 / LA EXPANSIÓN', title: ['DE UN BROTE', 'AL MUNDO'], detail: '2019 — 2020  /  CONEXIONES GLOBALES', accent: red},
  {tag: '03 / LA TRANSMISIÓN', title: ['EL VIRUS', 'VIAJABA EN EL AIRE'], detail: 'PARTÍCULAS RESPIRATORIAS', accent: red},
  {tag: '04 / EL CONTAGIO SILENCIOSO', title: ['SIN SÍNTOMAS', 'TAMBIÉN CONTAGIABA'], detail: 'INTERIORES CON POCA VENTILACIÓN', accent: red},
  {tag: '05 / EL RIESGO', title: ['¿PODRÍA', 'REPETIRSE?'], detail: 'RIESGO POSIBLE ≠ DESTINO INEVITABLE', accent: '#ffb276'},
  {tag: '06 / LA PREVENCIÓN', title: ['ESTAR', 'PREPARADOS'], detail: 'VIGILANCIA  /  AIRE LIMPIO  /  VACUNAS', accent: cyan},
];
const nodes = [[215,320],[310,220],[440,350],[510,200],[590,310],[670,245],[745,390],[660,510],[470,525],[310,465],[805,260],[175,440]];
const links = [[0,1],[0,2],[0,11],[1,3],[1,2],[2,3],[2,4],[2,8],[3,4],[3,5],[4,5],[4,6],[4,7],[4,8],[5,10],[5,6],[6,7],[6,10],[7,8],[8,9],[9,11],[9,2]];

const Virus: React.FC<{x: number; y: number; r: number; phase: number; opacity?: number}> = ({x,y,r,phase,opacity=1}) => (
  <g transform={`translate(${x} ${y}) rotate(${phase}) scale(${r/180})`} opacity={opacity}>
    <circle r="218" fill="url(#halo)" />
    {Array.from({length: 18}, (_, i) => {
      const a = i * 20;
      const len = 27 + random(`spike${i}`)*28;
      return <g key={i} transform={`rotate(${a})`}>
        <path d={`M0 -153 Q-10 -${170+len/2} 0 -${180+len}`} fill="none" stroke="#a84651" strokeWidth="12" strokeLinecap="round"/>
        <path d={`M-15 -${182+len} Q0 -${199+len} 15 -${182+len} L9 -${174+len} L-9 -${174+len} Z`} fill="#f47c80" stroke="#ffacaa" strokeWidth="2"/>
      </g>;
    })}
    <circle r="167" fill="url(#virusBody)" stroke="#e2787c" strokeWidth="2"/>
    {Array.from({length: 62}, (_,i)=>{
      const a=random(`va${i}`)*Math.PI*2, d=Math.sqrt(random(`vd${i}`))*150;
      return <circle key={i} cx={Math.cos(a)*d} cy={Math.sin(a)*d} r={3+random(`vr${i}`)*9} fill={i%3===0?'#ffb2a0':'#411c32'} opacity={0.2+random(`vo${i}`)*0.48}/>;
    })}
    <ellipse cx="-49" cy="-69" rx="87" ry="40" fill="#ffd0ba" opacity=".09" transform="rotate(-27)"/>
  </g>
);

const Person: React.FC<{x:number;y:number;scale?:number;accent?:string;facing?:number}> = ({x,y,scale=1,accent='#6d879e',facing=1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale*facing} ${scale})`}>
    <path d="M-87 160 Q-78 85 -36 68 L-31 37 Q-75 11 -68 -47 Q-65 -103 -9 -110 Q53 -118 66 -58 L83 -19 Q88 -8 69 -5 L66 27 Q63 51 32 49 L29 75 Q79 91 96 160 Z" fill="url(#person)" stroke={accent} strokeWidth="3" strokeLinejoin="round"/>
    <path d="M63 -34 L69 -34 M66 11 L53 11" stroke={accent} strokeWidth="3" strokeLinecap="round"/>
  </g>
);

const Globe: React.FC<{t:number;network?:boolean;accent:string}> = ({t,network=false,accent}) => {
  const count = Math.floor(interpolate(t,[0,4.7],[1,links.length],clamp));
  return <g>
    <circle cx="500" cy="410" r="350" fill="url(#halo)" opacity=".6"/>
    <circle cx="500" cy="410" r="309" fill="url(#earth)" stroke={accent} strokeWidth="2" strokeOpacity=".6"/>
    <g clipPath="url(#earthClip)">
      {[-210,-140,-70,0,70,140,210].map(y=><ellipse key={y} cx="500" cy={410+y} rx={Math.sqrt(309**2-y**2)} ry="35" fill="none" stroke="#8ca3c2" strokeOpacity=".16" strokeWidth="2"/>)}
      {[75,150,230,305].map(x=><ellipse key={x} cx="500" cy="410" rx={x} ry="309" fill="none" stroke="#8ca3c2" strokeOpacity=".16" strokeWidth="2"/>)}
      <g fill="#5a768d" opacity={network ? .19 : .47} stroke="#91a9b5" strokeWidth="1.5" transform={`translate(${Math.sin(t*.5)*12} 0)`}>
        <path d="M195 251 L235 204 302 181 365 197 395 239 366 267 340 278 323 320 288 335 301 366 265 353 243 315 205 297Z"/>
        <path d="M322 367 L369 381 395 422 380 480 355 521 334 579 313 548 318 488 291 440 297 399Z"/>
        <path d="M450 242 L492 209 543 227 552 259 520 279 484 273 465 297 436 279Z"/>
        <path d="M475 309 L524 294 575 321 595 367 570 419 544 459 521 514 489 478 479 421 446 369Z"/>
        <path d="M543 240 L609 208 689 208 742 245 801 253 819 301 780 337 734 319 710 357 665 347 637 398 608 361 578 318 547 286Z"/>
        <path d="M695 480 L749 452 795 478 811 527 765 554 709 538 681 515Z"/>
      </g>
      {links.slice(0,count).map(([a,b],i)=>{
        const [x1,y1]=nodes[a], [x2,y2]=nodes[b];
        return <path key={i} d={`M${x1} ${y1} Q${(x1+x2)/2} ${Math.min(y1,y2)-65} ${x2} ${y2}`} stroke={accent} strokeWidth={network?3:2} strokeOpacity={.35+.4*Math.sin(t*2+i)**2} fill="none" strokeDasharray={network?'7 8':undefined} strokeDashoffset={-t*28}/>;
      })}
      {nodes.slice(0,Math.min(nodes.length,2+Math.floor(t*3))).map(([x,y],i)=><g key={i}>
        <circle cx={x} cy={y} r={12+5*Math.sin(t*3+i)} fill={accent} opacity=".15"/>
        <circle cx={x} cy={y} r="5" fill={accent}/>
      </g>)}
    </g>
    <ellipse cx="500" cy="410" rx="400" ry="115" fill="none" stroke={accent} strokeOpacity=".28" strokeDasharray="5 14" transform="rotate(-28 500 410)"/>
    <circle cx={500+400*Math.cos(t*.5)} cy={410+115*Math.sin(t*.5)} r="5" fill={accent} opacity=".8" transform="rotate(-28 500 410)"/>
  </g>;
};

const Visual: React.FC<{scene:number;t:number;accent:string}> = ({scene,t,accent}) => (
  <svg viewBox="0 0 1000 820" width="100%" height="100%" aria-hidden="true">
    <defs>
      <radialGradient id="halo"><stop stopColor={accent} stopOpacity=".24"/><stop offset="1" stopColor={accent} stopOpacity="0"/></radialGradient>
      <radialGradient id="virusBody" cx="30%" cy="24%" r="76%"><stop stopColor="#e78a80"/><stop offset=".36" stopColor="#9b4550"/><stop offset=".75" stopColor="#432033"/><stop offset="1" stopColor="#180f1c"/></radialGradient>
      <radialGradient id="earth" cx="34%" cy="24%" r="78%"><stop stopColor="#28435d"/><stop offset=".65" stopColor="#101d31"/><stop offset="1" stopColor="#070c17"/></radialGradient>
      <linearGradient id="person" x2=".8" y2="1"><stop stopColor="#25394c"/><stop offset="1" stopColor="#0b1320"/></linearGradient>
      <linearGradient id="shield" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#214e56"/><stop offset="1" stopColor="#0a1a26"/></linearGradient>
      <clipPath id="earthClip"><circle cx="500" cy="410" r="309"/></clipPath>
    </defs>
    {[250,330,390].map(r=><circle key={r} cx="500" cy="410" r={r} fill="none" stroke={accent} strokeOpacity=".09" strokeWidth="1.5" strokeDasharray={r===390?'4 15':undefined}/>)}
    <path d="M500 18 V62 M500 758 V802 M20 410 H64 M936 410 H980" stroke={accent} strokeOpacity=".35" strokeWidth="2"/>
    {scene===0 && <g>
      <Virus x={205} y={205+15*Math.sin(t)} r={64} phase={-t*9} opacity={.48}/>
      <Virus x={807} y={602-12*Math.sin(t)} r={91} phase={t*8} opacity={.44}/>
      <Virus x={500} y={410} r={220+t*8} phase={t*8-12}/>
      <path d="M122 665 H270 L340 594 M870 155 H733 L667 221" stroke={accent} strokeOpacity=".65" strokeWidth="2" fill="none"/>
      <text x="118" y="693" fill={accent} fontSize="20" letterSpacing="3">SARS-CoV-2</text>
      <text x="735" y="143" fill="#b6c5d6" fontSize="17" letterSpacing="2">ILUSTRACIÓN</text>
    </g>}
    {(scene===1||scene===4) && <Globe t={t} network={scene===4} accent={accent}/>}
    {scene===2 && <g>
      <ellipse cx="500" cy="400" rx="370" ry="200" fill="url(#halo)"/>
      <Person x={245} y={410} scale={1.55} accent={red}/>
      <Person x={765} y={410} scale={1.55} facing={-1}/>
      {Array.from({length:45},(_,i)=>{
        const p=(t*.24+random(`air${i}`))%1;
        const x=365+p*280, y=389+(random(`ay${i}`)-.5)*(32+p*160)+Math.sin(p*8+i)*13;
        return <circle key={i} cx={x} cy={y} r={2+random(`ar${i}`)*5} fill={red} opacity={Math.sin(Math.PI*p)*.8}/>;
      })}
      <path d="M365 368 Q500 300 635 368 M365 410 Q500 478 635 410" stroke={red} strokeOpacity=".35" strokeDasharray="7 12" fill="none" strokeWidth="2"/>
      <text x="500" y="666" textAnchor="middle" fontSize="24" fill="#b8c6d5" letterSpacing="4">RESPIRAR · HABLAR · TOSER</text>
    </g>}
    {scene===3 && <g>
      <rect x="110" y="125" width="780" height="570" rx="28" fill="#101b2a" stroke="#61768c" strokeWidth="3"/>
      <path d="M110 585 H890 M250 125 V585 M750 125 V585" stroke="#4b6076" strokeOpacity=".45" strokeWidth="2"/>
      <rect x="375" y="160" width="250" height="160" rx="5" fill="#16283b" stroke="#72879b" strokeWidth="3"/>
      <path d="M500 160 V320 M375 240 H625" stroke="#72879b" strokeWidth="3"/>
      <rect x="465" y="230" width="70" height="48" rx="8" fill="#321c29" stroke={red} strokeWidth="2"/>
      <path d="M485 230 V215 A15 15 0 0 1 515 215 V230" fill="none" stroke={red} strokeWidth="3"/>
      {[240,415,585,760].map((x,i)=><Person key={x} x={x} y={477} scale={.74} accent={i===1?red:'#71879c'} facing={i%2===0?1:-1}/>)}
      {Array.from({length:65},(_,i)=>{
        const a=random(`room${i}`)*Math.PI*2, p=Math.min(1,t*.25+random(`rp${i}`)*.35), d=(60+random(`rd${i}`)*290)*p;
        return <circle key={i} cx={420+Math.cos(a)*d} cy={410+Math.sin(a)*d*.7} r={2+random(`rr${i}`)*4} fill={red} opacity={.15+p*.48}/>;
      })}
      <text x="500" y="652" textAnchor="middle" fontSize="22" fill={red} letterSpacing="3">AIRE POCO RENOVADO</text>
    </g>}
    {scene===5 && <g>
      <circle cx="500" cy="410" r="355" fill="url(#halo)"/>
      <g transform={`translate(500 410) scale(${.88+Math.min(t,1.2)*.1})`}>
        <path d="M0 -250 Q95 -195 220 -173 V5 Q215 165 0 270 Q-215 165 -220 5 V-173 Q-95 -195 0 -250Z" fill="url(#shield)" stroke={cyan} strokeWidth="5"/>
        <path d="M0 -217 Q85 -169 188 -150 V5 Q183 145 0 233 Q-183 145 -188 5 V-150 Q-85 -169 0 -217Z" fill="none" stroke={cyan} strokeOpacity=".24" strokeWidth="2"/>
        <path d="M-94 0 L-28 68 L104 -75" fill="none" stroke={cyan} strokeWidth="25" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="300" strokeDashoffset={interpolate(t,[.2,1.5],[300,0],clamp)}/>
      </g>
      {['VIGILANCIA','VENTILACIÓN','VACUNAS'].map((s,i)=><g key={s} opacity={interpolate(t,[i*.45+.5,i*.45+1],[0,1],clamp)}><rect x={105+i*267} y="705" width="255" height="54" rx="27" fill="#102c34" stroke={cyan} strokeOpacity=".55"/><text x={232.5+i*267} y="740" textAnchor="middle" fontSize="19" letterSpacing="2" fill={cyan}>{s}</text></g>)}
    </g>}
  </svg>
);

export const CovidShort: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = Math.min(5, Math.floor(frame/SCENE));
  const local = frame%SCENE;
  const t = local/FPS;
  const now = frame/FPS;
  const s = scenes[scene];
  const enter = interpolate(local,[0,12],[0,1],clamp);
  const exit = interpolate(local,[SCENE-9,SCENE-1],[1,.25],clamp);
  const active = captions.find(c=>now>=c.start && now<c.end);
  return <AbsoluteFill style={{background:'#070b14',color:white,fontFamily:'Arial, Helvetica, sans-serif',overflow:'hidden'}}>
    <AbsoluteFill style={{background:`radial-gradient(ellipse at 50% 46%, ${scene===5?'#102b35':'#261b2c'} 0%, #101725 38%, #070b14 77%)`}}/>
    <AbsoluteFill style={{opacity:.13,backgroundImage:'linear-gradient(#7891ad33 1px, transparent 1px), linear-gradient(90deg,#7891ad33 1px,transparent 1px)',backgroundSize:'84px 84px',maskImage:'radial-gradient(ellipse,black,transparent 76%)'}}/>
    {Array.from({length:48},(_,i)=>{
      const x=random(`px${i}`)*1080, y=(random(`py${i}`)*1920-frame*(.15+random(`pv${i}`)*.35)+1920)%1920;
      return <div key={i} style={{position:'absolute',left:x,top:y,width:2+random(`ps${i}`)*4,height:2+random(`ps${i}`)*4,borderRadius:'50%',background:s.accent,opacity:.12+.24*Math.sin(frame/45+i)**2}}/>;
    })}
    <div style={{position:'absolute',top:105,left:76,right:76,display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:24,fontWeight:700,letterSpacing:4,color:'#a8b7c9'}}><span>ARCHIVO / CIENCIA</span><span style={{color:s.accent}}>● DOCUMENTAL</span></div>
    <div style={{position:'absolute',top:168,left:76,right:76,height:2,background:'#53647a55'}}/>
    <AbsoluteFill style={{opacity:enter*exit,transform:`translateY(${(1-enter)*24}px)`}}>
      <div style={{position:'absolute',top:220,left:76,right:76}}>
        <div style={{color:s.accent,fontSize:27,fontWeight:800,letterSpacing:3,marginBottom:25}}>{s.tag}</div>
        {s.title.map((line,i)=><div key={line} style={{fontSize:line.length>19?67:line.length>15?78:96,fontWeight:900,letterSpacing:-2,lineHeight:1.04,color:i===1?s.accent:white}}>{line}</div>)}
      </div>
      <div style={{position:'absolute',left:40,top:500,width:1000,height:820,transform:`scale(${interpolate(local,[0,149],[.96,1.035],clamp)})`}}><Visual scene={scene} t={t} accent={s.accent}/></div>
      <div style={{position:'absolute',top:1330,left:76,right:76,textAlign:'center',fontSize:23,letterSpacing:2.5,fontWeight:700,color:'#a8b7c9'}}>{s.detail}</div>
    </AbsoluteFill>
    <div style={{position:'absolute',top:1410,left:76,right:76,height:205,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center'}}>
      {active ? <div style={{fontSize:65,fontWeight:900,lineHeight:1.16,textShadow:'0 4px 14px #000, 0 2px 3px #000',display:'flex',flexWrap:'wrap',justifyContent:'center',gap:'3px 16px'}}>{active.words.map((word,i)=><span key={i} style={{color:now>=word.start&&now<word.end?s.accent:white}}>{word.text}</span>)}</div> : !audioReady ? <div style={{fontSize:29,color:'#a8b7c9'}}>Vista previa sin voz · ejecutá tools/generate_audio.py</div> : null}
    </div>
    <div style={{position:'absolute',left:76,right:76,bottom:174,display:'flex',gap:9}}>{scenes.map((_,i)=><div key={i} style={{height:5,flex:1,background:'#293647',borderRadius:4,overflow:'hidden'}}><div style={{height:'100%',width:`${i<scene?100:i===scene?local/(SCENE-1)*100:0}%`,background:s.accent}}/></div>)}</div>
    <div style={{position:'absolute',left:76,right:76,bottom:125,display:'flex',justifyContent:'space-between',fontSize:20,letterSpacing:2,color:'#8496ac'}}><span>FUENTE: OMS / COVID-19</span><span>{String(scene+1).padStart(2,'0')} / 06</span></div>
    <Html5Audio src={staticFile('covid/ambient.wav')} volume={.23}/>
    {audioReady && <Html5Audio src={staticFile('covid/narration.wav')} volume={.95}/>}
  </AbsoluteFill>;
};
