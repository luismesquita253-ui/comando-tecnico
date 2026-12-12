/* Comando Técnico 1.78 — finalizações 3D com trajetória, trave e defesa */
let THREE=null, state=null, pending=null, raf=0, lastData=null, lastEventKey='';
const CDN='https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hex=(v,fallback)=>{try{return new THREE.Color(v||fallback)}catch(e){return new THREE.Color(fallback)}};
const mat=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
window.addEventListener('pointerdown',()=>{if(state?.audio)state.audio.start()},{passive:true});
function addBox(parent,w,h,d,x,y,z,material){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);parent.add(o);return o}
function addCylinder(parent,radius,length,x,y,z,material,axis='y'){const o=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,14),material);if(axis==='z')o.rotation.x=Math.PI/2;else if(axis==='x')o.rotation.z=Math.PI/2;o.position.set(x,y,z);parent.add(o);return o}
function addLine(parent,pts,material){const g=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p)));const l=new THREE.Line(g,material);parent.add(l);return l}
function makeField(s){
  const grass=mat(0x17643f), stripeA=mat(0x1c7048), stripeB=mat(0x155b39), white=new THREE.MeshBasicMaterial({color:0xe8f4ed,transparent:true,opacity:.86});
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(112,76),mat(0x0b1721));ground.rotation.x=-Math.PI/2;ground.position.y=-.16;s.add(ground);
  const field=new THREE.Mesh(new THREE.PlaneGeometry(105,68),grass);field.rotation.x=-Math.PI/2;field.position.y=0;s.add(field);
  for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(10.5,68),i%2?stripeA:stripeB);m.rotation.x=-Math.PI/2;m.position.set(-47.25+i*10.5,.012,0);s.add(m)}
  const y=.035;
  addLine(s,[[-52.5,y,-34],[52.5,y,-34],[52.5,y,34],[-52.5,y,34],[-52.5,y,-34]],white);
  addLine(s,[[0,y,-34],[0,y,34]],white);
  const circle=[];for(let i=0;i<=96;i++){const a=i/96*Math.PI*2;circle.push([9.15*Math.cos(a),y,9.15*Math.sin(a)])}addLine(s,circle,white);
  const arc=(cx,cz,r,a0,a1)=>{const p=[];for(let i=0;i<=40;i++){const a=a0+(a1-a0)*i/40;p.push([cx+r*Math.cos(a),y,cz+r*Math.sin(a)])}addLine(s,p,white)};
  for(const side of [-1,1]){const x=side*52.5;addLine(s,[[x,y,-20.15],[x-side*16.5,y,-20.15],[x-side*16.5,y,20.15],[x,y,20.15]],white);const sx=side*41.5;addLine(s,[[sx,y,-9.16],[sx-side*5.5,y,-9.16],[sx-side*5.5,y,9.16],[sx,y,9.16]],white);const spot=new THREE.Mesh(new THREE.CircleGeometry(.22,16),white);spot.rotation.x=-Math.PI/2;spot.position.set(side*41.5,.045,0);s.add(spot);
    const goalMat=mat(0xf4f7fb,.38,.18),netMat=new THREE.LineBasicMaterial({color:0xeaf3f7,transparent:true,opacity:.42});
    const gx=side*52.45,back=side*56.1;
    addCylinder(s,.13,2.5,gx,1.25,-3.66,goalMat);addCylinder(s,.13,2.5,gx,1.25,3.66,goalMat);
    addCylinder(s,.14,7.5,gx,2.48,0,goalMat,'z');
    addLine(s,[[gx,.05,-3.66],[back,.05,-3.66],[back,.05,3.66],[gx,.05,3.66]],netMat);
    addLine(s,[[gx,2.48,-3.66],[back,2.48,-3.66],[back,2.48,3.66],[gx,2.48,3.66]],netMat);
    for(let row=0;row<=8;row++){const z=-3.66+row*.915;addLine(s,[[gx,.08,z],[back,.08,z]],netMat);addLine(s,[[back,.08,z],[back,2.48,z]],netMat)}
    for(let row=0;row<=5;row++){const y=.08+row*.48;addLine(s,[[back,y,-3.66],[back,y,3.66]],netMat);addLine(s,[[gx,y,-3.66],[back,y,-3.66]],netMat);addLine(s,[[gx,y,3.66],[back,y,3.66]],netMat)}
    for(let col=1;col<8;col++){const x=gx+(back-gx)*col/8;addLine(s,[[x,.08,-3.66],[x,2.48,-3.66]],netMat);addLine(s,[[x,.08,3.66],[x,2.48,3.66]],netMat)}
    for(let row=1;row<5;row++){const y=.08+row*.48;addLine(s,[[gx,y,-3.66],[back,y,-3.66]],netMat);addLine(s,[[gx,y,3.66],[back,y,3.66]],netMat)}
    const goalGlow=new THREE.PointLight(0xe8f4ff,.7,12);goalGlow.position.set(gx,2.4,0);s.add(goalGlow);
  }
  const stand=mat(0x15283b),seat1=mat(0x31445b),seat2=mat(0x263a50),rail=mat(0x9eacb7,.5,.3);
  for(const side of [-1,1]){
    addBox(s,108,4,7,0,1.8,side*39.5,stand);
    for(let row=0;row<3;row++)addBox(s,106,1.05,1.5,0,4.1+row*1.15,side*(36.7+row*1.45),row%2?seat1:seat2);
    addBox(s,108,.18,.18,0,7.7,side*42.8,rail);
  }
  const flood=mat(0x233a50);
  for(const x of [-47,47])for(const z of [-39,39]){addBox(s,.45,12,.45,x,6,z,flood);const lamp=new THREE.Mesh(new THREE.BoxGeometry(3,.25,1.1),mat(0xd9e8f2,.4,.2));lamp.position.set(x,12.2,z);s.add(lamp)}
}
function addCrowd(scene){
  const geometry=new THREE.BoxGeometry(.34,.48,.34),material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
  const total=1440,people=new THREE.InstancedMesh(geometry,material,total),dummy=new THREE.Object3D();
  let n=0;
  for(const side of [-1,1])for(let row=0;row<3;row++)for(let i=0;i<120;i++){
    const x=-52+i*(104/119),z=side*(37.8+row*1.45),y=4.45+row*1.12;
    dummy.position.set(x,y,z);dummy.rotation.y=(i%7)*.08;dummy.scale.set(.85+(i%3)*.08,.8+(i%4)*.08,.85);dummy.updateMatrix();people.setMatrixAt(n,dummy.matrix);
    const color=new THREE.Color().setHSL(((i*17+row*31+(side>0?40:0))%360)/360,.28,.35+(i%4)*.08);people.setColorAt(n,color);n++;
  }
  for(const side of [-1,1])for(let row=0;row<3;row++)for(let i=0;i<120;i++){
    const z=-31+i*(62/119),x=side*(55.8+row*1.45),y=4.4+row*1.1;
    dummy.position.set(x,y,z);dummy.rotation.y=side*Math.PI/2;dummy.scale.set(.85,.9,.85);dummy.updateMatrix();people.setMatrixAt(n,dummy.matrix);
    const color=new THREE.Color().setHSL(((i*13+row*29+(side>0?120:0))%360)/360,.3,.34+(i%4)*.08);people.setColorAt(n,color);n++;
  }
  people.instanceMatrix.needsUpdate=true;if(people.instanceColor)people.instanceColor.needsUpdate=true;scene.add(people);
}
function makePlayer(teamColor,trim,id){
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  const skinColors=[0x8b563d,0xb87955,0xd49a73,0x70432f,0xe0b08a,0x9a654d];
  const skin=mat(skinColors[id%skinColors.length]),shirt=mat(teamColor),shorts=mat(trim),socks=mat(0xe9edf2),boots=mat(0x18202a),hair=mat([0x211a16,0x4a3021,0x17191c][id%3]);
  const torso=new THREE.Mesh(new THREE.CylinderGeometry(.32,.39,.72,9),shirt);torso.position.y=1.24;body.add(torso);
  for(const side of [-1,1]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.055,.48,.025),trim);stripe.position.set(side*.13,1.25,.337);body.add(stripe)}
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.16,.035,6,16),mat(0xf1f4f7));collar.rotation.x=Math.PI/2;collar.position.y=1.59;body.add(collar);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.205,12,10),skin);head.position.y=1.82;body.add(head);
  const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.211,12,7,0,Math.PI*2,0,Math.PI*.48),hair);hairCap.position.y=1.88;body.add(hairCap);
  const shortsMesh=new THREE.Mesh(new THREE.CylinderGeometry(.28,.31,.34,9),shorts);shortsMesh.position.y=.72;body.add(shortsMesh);
  const arms=[];
  for(const side of [-1,1]){const pivot=new THREE.Group();pivot.position.set(side*.39,1.48,0);body.add(pivot);const arm=new THREE.Mesh(new THREE.CylinderGeometry(.095,.115,.52,8),shirt);arm.position.y=-.23;pivot.add(arm);const hand=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),skin);hand.position.y=-.5;pivot.add(hand);pivot.rotation.z=side*.1;arms.push(pivot)}
  const legs=[];
  for(const side of [-1,1]){const pivot=new THREE.Group();pivot.position.set(side*.16,.62,0);body.add(pivot);const leg=new THREE.Mesh(new THREE.CylinderGeometry(.115,.09,.5,8),skin);leg.position.y=-.25;pivot.add(leg);const sock=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.28,8),socks);sock.position.y=-.52;pivot.add(sock);const boot=new THREE.Mesh(new THREE.BoxGeometry(.17,.12,.32),boots);boot.position.set(0,-.68,.07);pivot.add(boot);legs.push(pivot)}
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.42,16),new THREE.MeshBasicMaterial({color:0x06140d,transparent:true,opacity:.28}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.025;root.add(shadow);
  root.userData={body,legs,arms,phase:(id%11)*.57,baseY:0,injured:false,expelled:false};return root;
}

function createAudioSystem(){
  const root='https://raw.githubusercontent.com/eventanilha82/arena-ai/c81d2ab73777f679468169a613a7ee3a143e7e68/assets/sounds/runtime_assets/';
  const urls={
    crowd:root+'stadium_air_loop.wav',
    kick:root+'kick_grass_01.wav',
    whoosh:root+'ball_whoosh_01.wav',
    net:root+'net_ripple_01.wav',
    cheer:root+'goal_roar_pixabay_01.wav',
    gasp:root+'crowd_near_miss_01.wav'
  };
  const make=(url,loop=false,preload='none')=>{
    const a=new Audio(url);a.loop=loop;a.preload=preload;a.volume=1;return a;
  };
  const clips={
    crowd:make(urls.crowd,true,'none'),
    kick:make(urls.kick,false,'auto'),
    whoosh:make(urls.whoosh,false,'auto'),
    net:make(urls.net,false,'auto'),
    cheer:make(urls.cheer,false,'none'),
    gasp:make(urls.gasp,false,'none')
  };
  // Keep the two key match sounds inside this repository; remote sources remain fallbacks.
  const localize=(clip,path)=>{
    fetch(path).then(r=>{if(!r.ok)throw new Error('audio asset unavailable');return r.text()})
      .then(encoded=>{clip.src='data:audio/wav;base64,'+encoded.trim();clip.load()})
      .catch(()=>{});
  };
  localize(clips.kick,'assets/audio/kick-grass-cc0.wav.b64');
  localize(clips.cheer,'assets/audio/goal-roar-pixabay.wav.b64');
  let enabled=true,unlocked=false,active=[];
  const play=(name,volume)=>{
    if(!enabled||!unlocked)return;
    const base=clips[name];if(!base)return;
    try{
      const clip=base.cloneNode(true);clip.loop=false;clip.volume=volume;
      active.push(clip);
      clip.addEventListener('ended',()=>{active=active.filter(x=>x!==clip)},{once:true});
      const p=clip.play();if(p&&p.catch)p.catch(()=>{});
    }catch(e){}
  };
  const start=()=>{
    unlocked=true;if(!enabled||!clips.crowd.paused)return;
    clips.crowd.volume=.075;
    const p=clips.crowd.play();if(p&&p.catch)p.catch(()=>{});
  };
  const setEnabled=value=>{
    enabled=value!==false;
    if(!enabled){
      clips.crowd.pause();active.forEach(a=>{a.pause();a.currentTime=0});active=[];
    }else if(unlocked)start();
  };
  const touch=(strong=false)=>{play('kick',strong ? .34 : .16);if(!strong)play('whoosh',.075)};
  const kick=()=>{play('kick',.62);play('whoosh',.18)};
  const cheer=intensity=>{if(intensity>1)play('cheer',.88);else play('gasp',.34)};
  const net=()=>play('net',.52);
  const destroy=()=>{clips.crowd.pause();active.forEach(a=>a.pause());active=[];unlocked=false};
  return {start,setEnabled,touch,kick,cheer,net,destroy};
}

function buildScene(){
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x07111d);scene.fog=new THREE.Fog(0x07111d,105,190);
  const camera=new THREE.PerspectiveCamera(42,1,.1,260);camera.position.set(0,72,84);camera.lookAt(0,0,0);
  const hemi=new THREE.HemisphereLight(0xdcecff,0x173c2b,2.15);scene.add(hemi);
  const key=new THREE.DirectionalLight(0xfff1d8,2.2);key.position.set(-28,55,22);scene.add(key);
  const rim=new THREE.DirectionalLight(0x6aa9ff,1.1);rim.position.set(28,28,-42);scene.add(rim);
  makeField(scene);addCrowd(scene);
  const ball=new THREE.Group();const ballMesh=new THREE.Mesh(new THREE.SphereGeometry(.48,18,14),mat(0xf3f5f4,.45));ball.add(ballMesh);
  for(let i=0;i<5;i++){const patch=new THREE.Mesh(new THREE.CircleGeometry(.13,5),mat(0x18232c));patch.position.set(Math.cos(i*1.256)*.32,Math.sin(i*1.256)*.32,.34);patch.lookAt(new THREE.Vector3(0,0,1));ball.add(patch)}
  scene.add(ball);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<700?1.2:1.6));renderer.setSize(900,500,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  renderer.domElement.className='ct3d-canvas';renderer.domElement.setAttribute('aria-label','Simulação de futebol em três dimensões');renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();delete window.CT3D;window.dispatchEvent(new Event('ct3d-ready'))});
  const teams=[[],[]];
  const clock=new THREE.Clock();
  const root=document.createElement('div');root.className='ct3d-stage';
  const hud=document.createElement('div');hud.className='ct3d-hud';hud.innerHTML='<span class="ct3d-live-dot"></span><b>SIMULAÇÃO 3D</b><span class="ct3d-hud-time">PRÉ-JOGO</span><button type="button" class="ct3d-camera-btn">CÂMERA TV</button>';
  const goal=document.createElement('div');goal.className='ct3d-goal-call';
  root.appendChild(renderer.domElement);root.appendChild(hud);root.appendChild(goal);
  state={scene,camera,renderer,ball,teams,clock,root,hud,goal,audio:createAudioSystem(),players:[],lastEvent:'',host:null,resizeObserver:null,raf:0,cameraMode:0,cameraFocus:new THREE.Vector3(0,0,0),closeup:false,referee:null,redCardMesh:null,ballFrom:new THREE.Vector3(0,.55,0),ballTarget:new THREE.Vector3(0,.55,0),ballElapsed:1,ballDuration:.7,ballArc:0,raycaster:new THREE.Raycaster(),pointer:new THREE.Vector2(),dragging:false,dragLine:null,shotAnim:null,passSequence:null,dragPlane:new THREE.Plane(new THREE.Vector3(0,1,0),0)};
  const canvas=renderer.domElement;canvas.style.touchAction='none';canvas.style.cursor='crosshair';
  const worldPoint=(event)=>{const rect=canvas.getBoundingClientRect();state.pointer.set((event.clientX-rect.left)/rect.width*2-1,-((event.clientY-rect.top)/rect.height)*2+1);state.raycaster.setFromCamera(state.pointer,state.camera);const hit=new THREE.Vector3();return state.raycaster.ray.intersectPlane(state.dragPlane,hit)?hit:null};
  canvas.addEventListener('pointerdown',event=>{state.audio?.start();if(!lastData?.awaitAction||state.dragging)return;const rect=canvas.getBoundingClientRect(),projected=state.ball.position.clone().project(state.camera),px=(projected.x+1)*rect.width/2,py=(1-projected.y)*rect.height/2;if(Math.hypot(event.clientX-rect.left-px,event.clientY-rect.top-py)>Math.max(38,Math.min(76,rect.width*.11)))return;state.dragging=true;state.dragStart=state.ball.position.clone();state.dragLast=worldPoint(event)||state.dragStart.clone();canvas.setPointerCapture?.(event.pointerId);event.preventDefault()});
  canvas.addEventListener('pointermove',event=>{if(!state.dragging)return;const p=worldPoint(event);if(!p)return;state.dragLast=p;if(state.dragLine)state.scene.remove(state.dragLine);const geo=new THREE.BufferGeometry().setFromPoints([state.dragStart.clone().add(new THREE.Vector3(0,.3,0)),p.clone().add(new THREE.Vector3(0,.3,0))]);state.dragLine=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xf3c34f,linewidth:3}));state.scene.add(state.dragLine);event.preventDefault()});
  const finishDrag=event=>{if(!state.dragging)return;state.dragging=false;if(state.dragLine){state.scene.remove(state.dragLine);state.dragLine.geometry.dispose();state.dragLine.material.dispose();state.dragLine=null}const p=worldPoint(event)||state.dragLast||state.dragStart;const dir=lastData?.event?.s==='a'?-1:1,forward=dir*(p.x-state.dragStart.x),accuracy=clamp(.88-Math.abs(p.z)/55,.18,.96);if(lastData?.awaitAction&&forward>2)window.dispatchEvent(new CustomEvent('ct3d-shot',{detail:{accuracy,dx:p.x-state.dragStart.x,dz:p.z-state.dragStart.z}}));event.preventDefault()};
  canvas.addEventListener('pointerup',finishDrag);canvas.addEventListener('pointercancel',finishDrag);
  return state;
}
function playerData(team,index,side){
  const p=team.players&&team.players[index]||{};
  const x=Number.isFinite(p.x)?p.x:(index%11===0?5:18+index*5);
  const z=Number.isFinite(p.y)?p.y:50;
  return {id:p.id,name:p.name||'Jogador',number:p.number||index+1,x,z,side};
}
function updateMatch(host,data){
  if(!state)buildScene();
  if(host&&state.root.parentNode!==host){host.replaceChildren(state.root);state.host=host}
  const s=state,teams=[data.home||{},data.away||{}];
  if(!s.cameraButtonBound){const cameraButton=s.hud.querySelector('.ct3d-camera-btn');cameraButton.addEventListener('click',()=>{s.cameraMode=(s.cameraMode+1)%2;cameraButton.textContent=s.cameraMode?'CÂMERA TÁTICA':'CÂMERA TV';resize()});s.cameraButtonBound=true;}
  if(!s.players.length){
    teams.forEach((team,side)=>{
      const color=hex(team.color,side?'#e8e8e8':'#1768c4'),trim=hex(team.trim,side?'#202a36':'#f4f4f4');
      for(let i=0;i<11;i++){const pd=playerData(team,i,side),model=makePlayer(color,trim,side*11+i);model.position.set((pd.x/100-.5)*96,.04,(pd.z/100-.5)*58);if(side)model.rotation.y=Math.PI;s.scene.add(model);s.teams[side].push({model,pd,side,index:i})}
    });
    s.players=s.teams.flat();
    s.referee=makePlayer(0x252525,0xe8e8e8,39);s.referee.scale.setScalar(.9);s.referee.visible=false;s.scene.add(s.referee);
    s.redCardMesh=new THREE.Mesh(new THREE.BoxGeometry(.2,.3,.025),mat(0xe32636));s.redCardMesh.position.set(0,-.1,.15);s.referee.userData.arms[0].add(s.redCardMesh);
  }
  const incoming=data.event||null;
  let ev=incoming;
  s.visualEvent=null;
  const eventKey=ev?(ev.t+':'+ev.m+':'+ev.s+':'+(ev.shooter||ev.p||'')+':'+(ev.outcome||'')+':'+(ev.shotZ??'')):'';
  if(eventKey&&eventKey!==s.lastEvent){
    s.lastEvent=eventKey;
    if(ev.t==='goal'||ev.t==='chance'){
      /* Resultado anunciado somente após a animação da bola. */
      s.goal.classList.remove('show');
    }
    else if(ev.t==='card'){s.goal.textContent='CARTÃO AMARELO';s.goal.classList.add('show');setTimeout(()=>s.goal.classList.remove('show'),1200)}
    else if(ev.t==='red'){s.goal.textContent='🟥 CARTÃO VERMELHO';s.goal.classList.add('show');setTimeout(()=>s.goal.classList.remove('show'),2100)}
    else if(ev.t==='inj'){s.goal.textContent='ATENDIMENTO MÉDICO';s.goal.classList.add('show');setTimeout(()=>s.goal.classList.remove('show'),1700)}
  }
  const minute=data.minute||0;s.hud.querySelector('.ct3d-hud-time').textContent=data.done?'FIM DE JOGO':data.paused?'INTERVALO':String(minute).padStart(2,'0')+"'";s.hud.style.opacity=data.done||data.paused?'.72':'1';
  let bx=0,bz=0;
  const attackingEvent=!!(ev&&(ev.t==='goal'||ev.t==='chance'));
  const direction=ev&&ev.s==='a'?-1:1;
  if(attackingEvent){
    /* Toda finalização controlada acontece já na entrada da área, nunca no círculo central. */
    bx=direction*(ev.t==='goal'?39:34);bz=minute%2?-6:6;
  }
  else if(ev&&(ev.t==='inj'||ev.t==='red')){bx=direction*8;bz=0}
  else{bx=Math.sin(minute*.43)*20;bz=Math.cos(minute*.31)*15}
  const animationKey=ev?(eventKey+':'+(data.awaitAction?'await':'active')):('minute:'+minute);
  if(animationKey!==s.animationKey){
    s.animationKey=animationKey;
    s.shotAnim=null;s.passSequence=null;
    s.ballFrom.copy(s.ball.position);s.ballTarget.set(bx,.55,bz);s.ballElapsed=0;s.ballDuration=.82;s.ballArc=.45;
    s.closeup=!!(ev&&(ev.t==='goal'||ev.t==='chance'||ev.t==='inj'||ev.t==='red'));
    s.cameraFocus.set(attackingEvent?direction*49:bx,0,attackingEvent?(ev.shotZ||0):bz);
    if(attackingEvent&&!data.awaitAction){
      const outcome=ev.outcome||(ev.t==='goal'?'goal':'saved');
      const shotZ=Number.isFinite(ev.shotZ)?ev.shotZ:(outcome==='post'?(ev.m%2?3.85:-3.85):outcome==='wide'?(ev.m%2?5.3:-5.3):(ev.m%2?-.9:.9));
      const targetY=outcome==='post'?(ev.postType==='crossbar'?2.75:.72):outcome==='wide'?1.85:outcome==='saved'?.92:1.25;
      const start=new THREE.Vector3(bx-direction*1.35,.72,bz);
      const target=new THREE.Vector3(direction*(outcome==='goal'?55.2:outcome==='saved'?49.4:52.55),targetY,shotZ);
      const attackingSide=ev.s==='a'?1:0;
      const shooter=s.players.find(entry=>entry.pd.id===ev.p&&entry.side===attackingSide);
      const shooterFoot=new THREE.Vector3(bx-direction*.63,.18,bz+.1);
      const foot=shooter?shooterFoot.clone():start.clone();
      const passCount=data.autoSim?1:2,passes=[],receivers=[],used=new Set();
      for(let n=0;n<passCount;n++){
        const px=clamp(bx-direction*(5.2-n*2.7),-43,43);
        const pz=clamp(bz+(n===0?3.2:-2.7),-25,25);
        const choices=s.players.filter(entry=>entry.side===attackingSide&&entry!==shooter&&entry.index!==0&&!used.has(entry));
        choices.sort((a,b)=>Math.hypot(a.model.position.x-px,a.model.position.z-pz)-Math.hypot(b.model.position.x-px,b.model.position.z-pz));
        const receiver=choices[0],point=new THREE.Vector3(px,.18,pz);
        if(receiver){used.add(receiver);receivers.push({entry:receiver,point})}
        passes.push(point);
      }
      passes.push(shooterFoot);
      s.passSequence={points:[foot,...passes],receivers,index:0,elapsed:0,hold:0,justReleased:false,activeReceiver:null,duration:data.autoSim?.23:.36,from:foot.clone(),to:passes[0].clone(),finalShot:{key:eventKey,from:shooterFoot.clone(),target:target.clone(),direction,outcome,shotZ,elapsed:0,duration:data.autoSim?.86:1.72,impact:outcome==='saved'?.79:outcome==='post'?.91:outcome==='wide'?.98:1,arc:outcome==='goal'?1.15:outcome==='saved'?.82:.55,notified:false}};
      s.ball.position.copy(foot);s.cameraFocus.set(direction*43,0,shotZ);s.audio?.touch(false);
    }
  }
  const eventPlayer=ev&&(ev.t==='inj'||ev.t==='red')?s.players.find(entry=>entry.pd.id===ev.p&&entry.side===(ev.s==='a'?1:0)):null;
  if(eventPlayer)s.cameraFocus.set(eventPlayer.model.position.x,0,eventPlayer.model.position.z);
  if(s.referee){s.referee.visible=!!(ev&&ev.t==='red');if(ev&&ev.t==='red'){s.referee.position.set(bx-direction*4,.04,bz+3);s.referee.rotation.y=ev.s==='a'?Math.PI:0;s.referee.userData.arms[0].rotation.z=-1.15}}
  s.players.forEach((entry)=>{
    const {model,pd,side,index}=entry,attacking=attackingEvent&&((ev.s==='a')===(side===1));
    let tx=(pd.x/100-.5)*96*(side?-1:1),tz=(pd.z/100-.5)*58;
    if(attacking){const runner=index%4===0||index===9||pd.id===ev.p;if(pd.id===ev.p){tx=bx-direction*1.05;tz=bz}else{tx=runner?bx-direction*(5+(index%3)*4):clamp(tx+direction*7,-49,49);tz=runner?clamp(bz+(index%3-1)*6,-30,30):clamp(tz+(index%2?-3:3),-31,31)}}
    const nearby=Math.abs(tx-bx)<24&&Math.abs(tz-bz)<18&&index%3===0;
    if(nearby&&!data.paused&&!data.done){tx+=Math.sign(bx-tx)*4;tz+=(bz-tz)*.35}
    const passTarget=s.passSequence?.receivers?.find(r=>r.entry===entry);
    if(passTarget){tx=passTarget.point.x;tz=passTarget.point.z}
    const defendingKeeper=attackingEvent&&index===0&&side===(ev.s==='a'?0:1);
    if(defendingKeeper){tx=direction*49.4;tz=clamp((Number.isFinite(ev.shotZ)?ev.shotZ:0)*.72,-2.8,2.8);model.userData.diving=(ev.outcome||'')==='saved';model.userData.diveSide=Math.sign((ev.shotZ||0)-tz)||1}
    else model.userData.diving=false;
    if(eventPlayer&&entry===eventPlayer){tx=model.position.x;tz=model.position.z;model.userData.injured=ev.t==='inj';model.userData.expelled=ev.t==='red'}
    if(model.userData.expelled){tx=side===0?-49:49;tz=clamp(tz+(index%2?2:-2),-32,32)}
    model.userData.targetX=tx;model.userData.targetZ=tz;model.userData.running=!!((attacking||nearby)&&!data.paused&&!data.done&&!model.userData.injured&&!model.userData.expelled);
    model.userData.celebrating=!!(ev&&ev.t==='goal'&&((ev.s==='h'&&side===0)||(ev.s==='a'&&side===1)));
    model.userData.kicking=!!(attacking&&ev&&ev.p===pd.id&&(ev.t==='goal'||ev.t==='chance'));
  });
  lastData=data;s.audio?.setEnabled(data.soundEnabled!==false);
  if(!s.raf){const animate=()=>{if(!state)return;s.raf=requestAnimationFrame(animate);const dt=Math.min(s.clock.getDelta(),.05),t=s.clock.elapsedTime;
    s.players.forEach(({model})=>{const u=model.userData;model.position.x+=(u.targetX-model.position.x)*Math.min(1,dt*(u.injured?1.5:3.4));model.position.z+=(u.targetZ-model.position.z)*Math.min(1,dt*(u.injured?1.5:3.4));const run=u.running&&!lastData?.paused&&!lastData?.done;const swing=run?Math.sin(t*10+u.phase)*.58:Math.sin(t*2+u.phase)*.035;u.legs[0].rotation.x=u.injured?0:(u.kicking?Math.sin(t*15+u.phase)*1.05:swing);u.legs[1].rotation.x=u.injured?0:(u.kicking?-.22:-swing);u.arms[0].rotation.x=u.diving?-1.25:(u.celebrating?-.95:-swing*.48);u.arms[1].rotation.x=u.diving?-.85:(u.celebrating?.95:swing*.48);u.body.rotation.z+=(((u.injured?1.38:0)+(u.diving?u.diveSide*.72:0))-u.body.rotation.z)*Math.min(1,dt*3);u.body.position.y=(u.injured?-.32:(run?Math.abs(Math.sin(t*10+u.phase))*.045:Math.sin(t*2+u.phase)*.012))+(u.celebrating?Math.abs(Math.sin(t*8+u.phase))*.12:0)});
    if(s.passSequence&&!s.shotAnim){
      const seq=s.passSequence;
      if(seq.hold>0){
        seq.hold=Math.max(0,seq.hold-dt);s.ball.position.copy(seq.to);s.ball.rotation.z+=dt*.7;
        if(seq.hold===0&&seq.activeReceiver){seq.activeReceiver.entry.model.userData.kicking=false;seq.activeReceiver=null;seq.justReleased=true}
      }else{
        if(seq.justReleased){s.audio?.touch(false);seq.justReleased=false}
        seq.elapsed+=dt;const q=clamp(seq.elapsed/seq.duration,0,1),ease=q*q*(3-2*q);
        s.ball.position.lerpVectors(seq.from,seq.to,ease);s.ball.position.y=.18+Math.sin(q*Math.PI)*.28;s.ball.rotation.z+=dt*3.5;
        if(q>=1){
          seq.index++;
          if(seq.index<seq.points.length-1){
            seq.from.copy(seq.to);seq.to.copy(seq.points[seq.index+1]);seq.elapsed=0;
            const receiver=seq.receivers[seq.index-1];
            if(receiver){seq.activeReceiver=receiver;receiver.entry.model.userData.kicking=true}
            seq.hold=lastData?.autoSim?.06:.16;
          }else{const sh=seq.finalShot;s.audio?.kick();s.shotAnim=sh;s.ball.position.copy(sh.from);s.passSequence=null}
        }
      }
    }
    if(s.shotAnim){
      const sh=s.shotAnim;sh.elapsed=Math.min(sh.duration,sh.elapsed+dt);const progress=clamp(sh.elapsed/sh.duration,0,1);
      if(progress<sh.impact){
        const q=progress/sh.impact,ease=q*q*(3-2*q);s.ball.position.lerpVectors(sh.from,sh.target,ease);s.ball.position.y+=Math.sin(q*Math.PI)*sh.arc;
      }else{
        const q=(progress-sh.impact)/Math.max(.001,1-sh.impact);
        s.ball.position.set(sh.target.x-sh.direction*q*(sh.outcome==='post'?4.2:sh.outcome==='saved'?6.5:8),Math.max(.48,sh.target.y*(1-q)+.55*q),sh.target.z+(sh.outcome==='post'?q*2.2:sh.outcome==='saved'?q*.8:q*1.2));
      }
      s.ball.rotation.z+=dt*10;
      if(progress>=sh.impact&&!sh.impactSound){sh.impactSound=true;if(sh.outcome==='goal')s.audio?.net()}
      if(progress>=1&&!sh.notified){sh.notified=true;if(sh.outcome==='goal')s.audio?.cheer(1.35);else if(sh.outcome==='saved'||sh.outcome==='post')s.audio?.cheer(.42);s.goal.textContent=sh.outcome==='goal'?'⚽  G O L !':sh.outcome==='saved'?'DEFENDEU!':sh.outcome==='post'?'NA TRAVE!':'PRA FORA!';s.goal.classList.add('show');setTimeout(()=>s.goal.classList.remove('show'),1450);window.dispatchEvent(new CustomEvent('ct3d-shot-finished',{detail:{key:sh.key,outcome:sh.outcome}}));s.shotAnim=null}
    }else{
      s.ballElapsed=Math.min(s.ballDuration,s.ballElapsed+dt);const progress=clamp(s.ballElapsed/s.ballDuration,0,1),ease=progress*progress*(3-2*progress);s.ball.position.lerpVectors(s.ballFrom,s.ballTarget,ease);s.ball.position.y+=Math.sin(progress*Math.PI)*s.ballArc;s.ball.rotation.z+=dt*2.2;
    }
    if(s.cameraMode===0){const portrait=s.camera.aspect<.82;if(s.closeup){const f=s.cameraFocus,d=new THREE.Vector3(f.x-(f.x>0?1:-1)*21,portrait?38:30,f.z+(portrait?16:22));s.camera.position.lerp(d,Math.min(1,dt*1.8));s.camera.fov+=((portrait?42:33)-s.camera.fov)*Math.min(1,dt*2);s.camera.up.set(portrait?1:0,portrait?0:1,0);s.camera.lookAt(f.x,0,f.z)}else{const d=portrait?new THREE.Vector3(0,105,22):new THREE.Vector3(s.ball.position.x*.12,63,76);s.camera.position.lerp(d,Math.min(1,dt*1.5));s.camera.fov+=((portrait?48:38)-s.camera.fov)*Math.min(1,dt*2);s.camera.up.set(portrait?1:0,portrait?0:1,0);s.camera.lookAt(s.ball.position.x*.08,0,s.ball.position.z*.08)}}
    s.renderer.render(s.scene,s.camera);
  };animate()}
  resize();
}
function resize(){
  if(!state)return;const s=state,host=s.root.parentElement;if(!host)return;
  const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),portrait=w/h<.82;s.camera.aspect=w/h;const ratio=Math.min(window.devicePixelRatio||1,w<700?1.2:1.6);if(s.renderer.getPixelRatio()!==ratio)s.renderer.setPixelRatio(ratio);
  if(portrait){s.camera.fov=s.cameraMode?46:48;s.camera.position.set(0,s.cameraMode?135:105,s.cameraMode?8:22);s.camera.up.set(1,0,0)}
  else{s.camera.fov=s.cameraMode?33:38;s.camera.position.set(0,s.cameraMode?96:63,s.cameraMode?8:76);s.camera.up.set(0,1,0)}
  s.camera.lookAt(0,0,0);s.camera.updateProjectionMatrix();s.renderer.setSize(w,h,false);
}
function destroy(){
  if(!state)return;cancelAnimationFrame(state.raf);if(state.resizeObserver)state.resizeObserver.disconnect();
  state.renderer.dispose();state.root.remove();state.audio?.destroy();state=null;lastData=null;lastEventKey='';
}
const api={render(host,data){if(!THREE){pending={host,data};return}try{updateMatch(host,data)}catch(e){console.warn('Falha ao iniciar a simulação 3D; usando campo alternativo.',e);delete window.CT3D;window.dispatchEvent(new Event('ct3d-ready'))}},destroy};
import(CDN).then(m=>{THREE=m;window.CT3D=api;window.dispatchEvent(new Event('ct3d-ready'));if(pending){const p=pending;pending=null;updateMatch(p.host,p.data)}}).catch(e=>{delete window.CT3D;console.warn('Three.js indisponível; mantendo campo alternativo.',e)});
window.addEventListener('resize',()=>resize());
