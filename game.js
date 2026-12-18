// ================= MIDNIGHT ESCAPE (Three.js) =================
const $=id=>document.getElementById(id), R=Math.random, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// ---------- Level data (levels are just data) ----------
const LV=[
 {need:{key:3},time:300,spd:1.6,sight:10},
 {need:{key:1,crowbar:1,fuse:1},time:240,spd:2.3,sight:14},
 {need:{key:2,crowbar:1,fuse:1},time:210,spd:3.0,sight:18}];
const DF=[{n:'Easy',t:1.3,s:.8,sh:.85},{n:'Normal',t:1,s:1,sh:1},{n:'Hard',t:.8,s:1.2,sh:1.15}];let diff=1,total=0;
const NOTES=['Note 1: "My name was Elias. I was locked in this house on a night just like this one."','Note 2: "They took the keys, the fuse, the crowbar. The lights died, and so did I."','Note 3: "I only want someone to open the door. Please... let me out too."'];
let stored={};try{stored=JSON.parse(localStorage.getItem('me_best')||'{}')}catch(e){}

// ---------- Renderer, scene, camera (Projection + View matrices) ----------
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,60);
cam.rotation.order='YXZ'; scene.add(cam);
const ren=new THREE.WebGLRenderer({antialias:true});
ren.setSize(innerWidth,innerHeight); ren.shadowMap.enabled=true; document.body.appendChild(ren.domElement);
scene.fog=new THREE.FogExp2(0x050505,.08);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ren.setSize(innerWidth,innerHeight)});

// ---------- Procedural textures (canvas) ----------
function tex(k,rx,ry){
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.fillStyle={wood:'#5a3a22',paper:'#4a2a3a',tile:'#eee',carpet:'#5a1212',conc:'#555'}[k];g.fillRect(0,0,128,128);
 if(k=='tile'){g.fillStyle='#111';for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)g.fillRect(i*32,j*32,32,32);}
 else if(k=='wood'){g.fillStyle='#3a2314';for(let i=0;i<8;i++)g.fillRect(0,i*16,128,2);}
 else if(k=='paper'){g.fillStyle='#6b3a4f';for(let i=0;i<8;i++)g.fillRect(i*16,0,6,128);}
 else{for(let i=0;i<300;i++){g.fillStyle='rgba(0,0,0,'+R()*.3+')';g.fillRect(R()*128,R()*128,3,3);}
  if(k=='conc'){g.fillStyle='rgba(20,50,40,.45)';g.beginPath();g.arc(40,80,22,0,7);g.fill();}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t;}

// Rooms: 0 living, 1 kitchen, 2 bedroom, 3 basement (lower floor)
const ROOMS=[
 {x:0,z:0,fl:'wood',wl:'paper',fog:.07,y:0,ceil:3},
 {x:0,z:-10,fl:'tile',wl:'conc',fog:.08,y:0,ceil:3},
 {x:10,z:-10,fl:'carpet',wl:'paper',fog:.09,y:0,ceil:3},
 {x:10,z:0,fl:'conc',wl:'conc',fog:.16,y:-2.5,ceil:1.5}];
const roomAt=(x,z)=>x<10?(z>0?0:1):(z>0?3:2);
const FM=ROOMS.map(r=>new THREE.MeshPhongMaterial({map:tex(r.fl,5,5),shininess:r.fl=='tile'?80:5}));
const WM=ROOMS.map(r=>new THREE.MeshPhongMaterial({map:tex(r.wl,3,2)}));
ROOMS.forEach((r,i)=>{
 const f=new THREE.Mesh(new THREE.PlaneGeometry(10,10),FM[i]);f.rotation.x=-Math.PI/2;f.position.set(r.x+5,r.y,r.z+5);f.receiveShadow=true;scene.add(f);
 const c=new THREE.Mesh(new THREE.PlaneGeometry(10,10),WM[i]);c.rotation.x=Math.PI/2;c.position.set(r.x+5,r.ceil,r.z+5);scene.add(c);});

// ---------- Boxes + AABB collision ----------
const colls=[], solids=[];
function box(x1,z1,x2,z2,y1,y2,mat,solid=true){
 const m=new THREE.Mesh(new THREE.BoxGeometry(x2-x1,y2-y1,z2-z1),mat);
 m.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);m.castShadow=m.receiveShadow=true;scene.add(m);
 const c={x1,z1,x2,z2};if(solid){colls.push(c);solids.push(m);}return {m,c};}
const blocked=(x,z)=>colls.some(c=>x>c.x1-.3&&x<c.x2+.3&&z>c.z1-.3&&z<c.z2+.3);

// Walls [x1,z1,x2,z2] (gaps are doorways)
[[-.15,-10,.15,10],[19.85,-10,20.15,10],[0,-10.15,20,-9.85],[0,9.85,4,10.15],[6,9.85,20,10.15],
 [9.85,-10,10.15,-6],[9.85,-4,10.15,0],[9.85,0,10.15,4],[9.85,6,10.15,10],
 [0,-.15,4,.15],[6,-.15,10,.15],[10,-.15,20,.15],[10,3.85,14,4.15],[10,5.85,14,6.15]]
 .forEach(w=>box(w[0],w[1],w[2],w[3],-2.5,3,WM[roomAt((w[0]+w[2])/2+.01,(w[1]+w[3])/2+.01)]));
// Main door (slides up when opened)
const door=box(4,9.85,6,10.15,0,3,new THREE.MeshPhongMaterial({color:0x6b4a2a,shininess:30}));
// Furniture
const crateM=new THREE.MeshPhongMaterial({map:tex('wood',1,1)});
[[7,1,8,2],[2,3,3,4],[6,-9,7,-8],[8,-3,9,-2],[14,-9,15,-8],[12,-2,13,-1],[16,6,17,7],[12,8,13,9]]
 .forEach(c=>box(c[0],c[1],c[2],c[3],ROOMS[roomAt(c[0],c[1])].y,ROOMS[roomAt(c[0],c[1])].y+1,crateM));
const wardM=new THREE.MeshPhongMaterial({color:0x3a2a1e,shininess:15});
const wards=[[.2,7,1.2,9,2.3,8],[.2,-9,1.2,-7,2.3,-8],[18.8,-9,19.8,-7,17.7,-8],[18.8,1,19.8,3,17.7,2]];
wards.forEach(w=>box(w[0],w[1],w[2],w[3],ROOMS[roomAt(w[0],w[1])].y,ROOMS[roomAt(w[0],w[1])].y+2.2,wardM));
// Staircase (stacked box steps) from living room down to basement
for(let i=0;i<5;i++)box(10+i*.8,4,10.8+i*.8,6,-2.5,-.5*(i+1),FM[3],false);
// Height of the floor under the player (smooth stair following uses this)
function floorY(x,z){if(x<10)return 0;if(x<14&&z>4&&z<6)return -.5*(Math.floor((x-10)/.8)+1);return -2.5;}

// ---------- Lighting ----------
scene.add(new THREE.AmbientLight(0x222233,.5));
const mkL=(c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d);l.position.set(x,y,z);scene.add(l);return l;};
const lChan=mkL(0xffaa66,1.2,14,0,0,0), lKit=mkL(0xaaffff,1,12,5,2.7,-5),
      lBed=mkL(0xff9933,.9,12,15,2.7,-5), lBase=mkL(0xff2222,1.1,12,15,.8,5);
// Swinging chandelier
const chan=new THREE.Group();chan.position.set(5,3,5);
const cb=new THREE.Mesh(new THREE.SphereGeometry(.25,12,12),new THREE.MeshPhongMaterial({color:0xffdd99,emissive:0xaa7733,shininess:100}));
cb.position.y=-.8;chan.add(cb);chan.add(lChan);lChan.position.set(0,-.8,0);scene.add(chan);
// Flashlight (spotlight with shadow mapping) attached to the camera
const fl=new THREE.SpotLight(0xfff2cc,2.4,28,.5,.4);
fl.castShadow=true;fl.shadow.mapSize.set(1024,1024);fl.shadow.camera.far=28;
cam.add(fl,fl.target);fl.target.position.set(0,0,-1);

// ---------- Items ----------
const SP=[[3,8],[8,1.5],[2,-4],[9,-8],[12,-5],[18,-2],[15,3],[18,8],[12,-8],[8,-6],[16,9]];
let items=[];
const IM={
 key:()=>new THREE.Mesh(new THREE.TorusGeometry(.18,.06,8,16),new THREE.MeshPhongMaterial({color:0xffd24a,specular:0xffffff,shininess:150})),
 crowbar:()=>new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.7,8),new THREE.MeshPhongMaterial({color:0xcc1111,shininess:90})),
 fuse:()=>new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.3,10),new THREE.MeshPhongMaterial({color:0x3377ff,emissive:0x1144ff})),
 note:()=>new THREE.Mesh(new THREE.BoxGeometry(.3,.02,.4),new THREE.MeshPhongMaterial({color:0xffffee,emissive:0x555544})),
 battery:()=>new THREE.Mesh(new THREE.BoxGeometry(.2,.35,.2),new THREE.MeshPhongMaterial({color:0x33ff66,emissive:0x116622}))};

// ---------- Ghost (The Phantom) ----------
const G=new THREE.Group();
const gm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{u:{value:0}},
 vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec3 n,v;uniform float u;void main(){float f=pow(1.-abs(dot(n,v)),2.);vec3 c=mix(vec3(.3,.5,.9),vec3(.8,.95,1.),f);gl_FragColor=vec4(c,.25+.6*f+.05*sin(u*3.));}'});
const gb=new THREE.Mesh(new THREE.SphereGeometry(.45,16,16),gm);gb.position.y=.5;
const gt=new THREE.Mesh(new THREE.ConeGeometry(.45,1.1,16),gm);gt.rotation.x=Math.PI;gt.position.y=-.1;gt.rotation.x=0;
G.add(gb,gt);scene.add(G);
const WP=[[5,6],[5,-5],[15,-5],[5,-5],[5,5],[12,5],[17,3],[17,8],[12,5]];
const gs={x:15,z:-5,wi:0,state:'patrol',lost:0};
const ray=new THREE.Raycaster();

// ---------- Game state ----------
let state='menu',lv=0,L=LV[0],have={},timeLeft=0,battery=100,msgT=0,dbgOn=false;
const P={x:5,z:8,y:0,yaw:0,pitch:0,hidden:false,bob:0,run:false,moving:false};
const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(state!='play'&&!(state=='pause'&&(e.code=='KeyP'||e.code=='Escape')))return;
 if(e.code=='KeyE')interact();
 if(e.code=='KeyC')hide();
 if(e.code=='KeyM'){mmOn=!mmOn;$('mm').style.display=mmOn?'block':'none';}
 if(e.code=='KeyB'){dbgOn=!dbgOn;$('dbg').style.display=dbgOn?'block':'none';}
 if(e.code=='KeyK'){for(const k in L.need)have[k]=L.need[k];say('Cheat: all items collected');}
 if(e.code=='KeyP'||e.code=='Escape')pauseGame();});
addEventListener('keyup',e=>keys[e.code]=false);
ren.domElement.addEventListener('click',()=>{if(state=='play')ren.domElement.requestPointerLock();});
addEventListener('mousemove',e=>{if(document.pointerLockElement&&state=='play'&&!P.hidden){P.yaw-=e.movementX*.0022;P.pitch=clamp(P.pitch-e.movementY*.0022,-1.2,1.2);}});

// ---------- Sound (Web Audio, synthesized) ----------
let AC;
function tone(f,d,type='sine',v=.15){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
 g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d);}
let nextBeat=0,nextStep=0;

// ---------- UI ----------
function overlay(t,m,b,cb){$('b2').style.display=$('df').style.display='none';$('t').textContent=t;$('m').textContent=m;$('b').textContent=b;$('b').onclick=cb;$('ov').style.display='flex';document.exitPointerLock&&document.exitPointerLock();}
function say(s,d){$('hud').dataset.msg=s;msgT=d||3;}
function lose(why){state='over';jingle(false);overlay('GAME OVER',why,'Try again',()=>startLevel(lv));}
function startLevel(i){
 lv=i;L=LV[i];have={};items.forEach(it=>scene.remove(it.m));items=[];
 const sp=SP.slice().sort(()=>R()-.5);let n=0;
 const add=t=>{const p=sp[n++];const m=IM[t]();m.position.set(p[0],floorY(p[0],p[1])+.9,p[1]);scene.add(m);items.push({t,m,y:m.position.y});};
 for(const k in L.need)for(let j=0;j<L.need[k];j++)add(k);
 add('battery');add('battery');add('note');
 door.m.position.y=1.5;door.c.x1=4;door.c.x2=6;doorOpen=false;
 Object.assign(P,{x:5,z:8,y:0,yaw:0,pitch:0,hidden:false});
 Object.assign(gs,{x:15,z:-5,wi:0,state:'patrol',lost:0});
 timeLeft=L.time*DF[diff].t;if(i==0)total=0;battery=100;state='play';$('ov').style.display='none';
 if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.value=48;g.gain.value=.03;o.connect(g);g.connect(AC.destination);o.start();}
}
let doorOpen=false;
function interact(){
 if(P.hidden)return;
 let best=null,bd=2;
 items.forEach(it=>{const d=Math.hypot(it.m.position.x-P.x,it.m.position.z-P.z);if(d<bd){bd=d;best=it;}});
 if(best){scene.remove(best.m);items=items.filter(i=>i!==best);
  if(best.t=='battery'){battery=Math.min(100,battery+40);say('Battery recharged');}
  else if(best.t=='note'){say(NOTES[lv],8);}
  else{have[best.t]=(have[best.t]||0)+1;say('Picked up '+best.t);}
  tone(880,.2,'triangle');return;}
 if(Math.hypot(5-P.x,10-P.z)<3){
  if(allHave()){doorOpen=true;door.c.x1=door.c.x2=-99;creak();say('The door is open - run!');}
  else say('The door is locked. Find all items.');}
}
const allHave=()=>Object.keys(L.need).every(k=>(have[k]||0)>=L.need[k]);
function hide(){
 if(P.hidden){P.hidden=false;if(P.fx!==undefined){P.x=P.fx;P.z=P.fz;}return;}
 for(const w of wards)if(Math.hypot(w[4]-P.x,w[5]-P.z)<1.8){P.hidden=true;P.x=(w[0]+w[2])/2;P.z=(w[1]+w[3])/2;P.y=floorY(P.x,P.z);
  P.yaw=w[4]>w[0]?Math.PI/2:-Math.PI/2;P.pitch=0;P.fx=w[4];P.fz=w[5];say('Hiding... press C to leave');return;}
}

// ---------- Per-frame update ----------
function update(dt,t){
 timeLeft-=dt;if(timeLeft<=0)return lose('Time ran out.');
 // Player input: turning, moving, running (translate + rotate)
 if(keys.ArrowLeft)P.yaw+=1.9*dt;if(keys.ArrowRight)P.yaw-=1.9*dt;
 if(P.hidden){}else{
  const f=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0), s=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  P.run=!!(keys.ShiftLeft||keys.ShiftRight);const sp=(P.run?5:2.6)*dt;
  const dx=(-Math.sin(P.yaw)*f+Math.cos(P.yaw)*s)*sp,dz=(-Math.cos(P.yaw)*f-Math.sin(P.yaw)*s)*sp;
  P.moving=f||s;
  if(!blocked(P.x+dx,P.z))P.x+=dx;if(!blocked(P.x,P.z+dz))P.z+=dz;
  if(P.moving){P.bob+=dt*(P.run?12:8);if(t>nextStep){tone(P.run?90:70,.08,'square',.05);nextStep=t+(P.run?.3:.5);}}}
 P.y+=(floorY(P.x,P.z)-P.y)*Math.min(1,dt*10); // smooth stairs
 // Camera = View matrix source
 const bob=P.moving?Math.sin(P.bob)*.045:0;
 cam.position.set(P.x,P.y+1.6+bob,P.z);cam.rotation.set(P.pitch,P.yaw,0);
 // Ghost AI state machine
 const gy=floorY(gs.x,gs.z)+1.1,d=Math.hypot(gs.x-P.x,gs.z-P.z);
 let see=false;
 if(!P.hidden&&d<L.sight*DF[diff].sh){const o=new THREE.Vector3(gs.x,gy,gs.z),tg=new THREE.Vector3(P.x,P.y+1.6,P.z);
  ray.set(o,tg.sub(o).normalize());ray.far=d;see=ray.intersectObjects(solids).length==0;}
 if(see){if(gs.state!='chase')whisper();gs.state='chase';gs.lost=3;}
 else if(gs.state=='chase'){gs.lost-=dt;if(gs.lost<=0||P.hidden)gs.state='patrol';}
 if(gs.state=='patrol'&&P.moving&&P.run&&!P.hidden&&d<12){whisper();gs.state='chase';gs.lost=2;} // noise attracts ghost
 const tx=gs.state=='chase'?P.x:WP[gs.wi][0],tz=gs.state=='chase'?P.z:WP[gs.wi][1];
 const dd=Math.hypot(tx-gs.x,tz-gs.z)||1,sp=L.spd*DF[diff].s*(gs.state=='chase'?1.4:1)*dt;
 gs.x+=(tx-gs.x)/dd*sp;gs.z+=(tz-gs.z)/dd*sp;
 if(gs.state=='patrol'&&dd<.5)gs.wi=(gs.wi+1)%WP.length;
 G.position.set(gs.x,gy+Math.sin(t*2)*.15,gs.z);G.rotation.y=Math.atan2(P.x-gs.x,P.z-gs.z);
 if(d<.9&&!P.hidden&&Math.abs(gy-1.1-P.y)<1.5)return lose('The Phantom caught you!');
 // Heartbeat, vignette and screen shake near the ghost
 const near=clamp(1-d/8,0,1);$('vig').style.opacity=near;gm.uniforms.u.value=t;$('gr').style.opacity=.06+.4*near;if(fc%3==0)grain();
 if(near>0){cam.position.x+=(R()-.5)*.04*near;cam.position.y+=(R()-.5)*.04*near;}
 if(t>nextBeat){tone(55,.15,'sine',.3);nextBeat=t+clamp(d/10,.35,1.4);}
 // Animations: items, chandelier, kitchen neon, door
 items.forEach(it=>{it.m.rotation.y+=dt*2;it.m.position.y=it.y+Math.sin(t*2+it.y)*.08;});
 chan.rotation.z=Math.sin(t*1.2)*.2;lChan.intensity=1.1+Math.sin(t*9)*.15;
 lKit.intensity=R()<.08?.1:1;
 door.m.position.y+=((doorOpen?4.7:1.5)-door.m.position.y)*Math.min(1,dt*2);
 // Per-room fog and flashlight battery
 const rm=ROOMS[roomAt(P.x,P.z)];scene.fog.density+=(rm.fog-scene.fog.density)*dt*2;
 scene.fog.color.set(roomAt(P.x,P.z)==3?0x120404:0x050505);
 battery=Math.max(0,battery-dt*.25);fl.intensity=2.4*Math.min(1,battery/15)*(battery<20&&R()<.1?.2:1);
 // Win: walk through the open door
 if(doorOpen&&P.z>10.3){jingle(true);state='win';total+=L.time*DF[diff].t-timeLeft;
  if(lv<2)overlay('LEVEL COMPLETE','You escaped level '+(lv+1)+'. The ghost will be faster next time.','Next level',()=>startLevel(lv+1));
  else {const k=DF[diff].n;if(!stored[k]||total<stored[k]){stored[k]=total;try{localStorage.setItem('me_best',JSON.stringify(stored))}catch(e){}}
  overlay('YOU ESCAPED!','Total time '+fmt(total)+' ('+k+'). Best: '+fmt(stored[k])+'.\n\nWhat you learned about The Phantom:\n'+NOTES.join('\n'),'Main menu',showMenu);};}
 world(dt,t);if(mmOn)drawMap(d);
 // HUD
 const need=Object.keys(L.need).map(k=>k+' '+(have[k]||0)+'/'+L.need[k]).join(', ');
 const s=Math.max(0,Math.ceil(timeLeft));msgT-=dt;
 $('hud').innerHTML='Level '+(lv+1)+' | '+need+'<br>Time '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' | Battery '+Math.round(battery)+'%'+(msgT>0?'<br><i>'+$('hud').dataset.msg+'</i>':'');
 if(dbgOn){const e=cam.matrixWorldInverse.elements,r=i=>[0,1,2,3].map(j=>e[j*4+i].toFixed(2)).join(' ');
  $('dbg').textContent='FPS '+fps+'\nGhost: '+gs.state+'  dist '+d.toFixed(1)+'\nView matrix:\n'+r(0)+'\n'+r(1)+'\n'+r(2)+'\n'+r(3)+'\nProjection: fov 70, f='+cam.projectionMatrix.elements[5].toFixed(2);}
}

// ---------- Menus, pause ----------
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function showMenu(){state='menu';overlay('MIDNIGHT ESCAPE','You are locked in an abandoned house. Collect the required items, open the main door and escape before time runs out. Avoid The Phantom: hide in wardrobes (C). Running is noisy and attracts it. Pick a difficulty:','Start',()=>startLevel(0));
 const d=$('df');d.style.display='block';d.innerHTML='';
 DF.forEach((x,i)=>{const b=document.createElement('button');b.textContent=x.n;b.className=i==diff?'sel':'';b.onclick=()=>{diff=i;showMenu()};d.appendChild(b);});
 const b2=$('b2');b2.style.display='inline-block';b2.textContent='Controls';
 b2.onclick=()=>overlay('CONTROLS','Arrows / WASD: move and turn\nMouse (click the game): look around\nShift: run (noisy, attracts the ghost)\nE: pick up items / open the door\nC: hide in a wardrobe (stand next to it)\nP or Esc: pause\nB: debug view (FPS, ghost state, matrices)\nK: cheat (all items)\nM: mini-map','Back',showMenu);}
function resume(){state='play';$('ov').style.display='none';}
function pauseGame(){if(state=='play'){state='pause';overlay('Paused','Arrows/WASD move, Shift run (noisy), E interact, C hide, B debug, K cheat, M map','Resume',resume);
 const b2=$('b2');b2.style.display='inline-block';b2.textContent='Quit to menu';b2.onclick=showMenu;}else if(state=='pause')resume();}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state=='play')setTimeout(()=>{if(state=='play')pauseGame()},80);});

// ---------- Extra sounds ----------
let lw=-9999;
function creak(){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(140,n);o.frequency.linearRampToValueAtTime(70,n+1);
 g.gain.setValueAtTime(.12,n);g.gain.linearRampToValueAtTime(0,n+1);o.connect(g);g.connect(AC.destination);o.start();o.stop(n+1);}
function whisper(){if(!AC||performance.now()-lw<6000)return;lw=performance.now();const n=Math.floor(AC.sampleRate*.9),b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<n;i++)a[i]=(R()*2-1)*Math.sin(Math.PI*i/n);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
 f.type='bandpass';f.frequency.value=1800;f.Q.value=3;g.gain.value=.5;s.buffer=b;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();}
function jingle(win){(win?[523,659,784,1046]:[220,165,110]).forEach((f,i)=>setTimeout(()=>tone(f,.4,win?'triangle':'sawtooth',.2),i*180));}

// ---------- Film grain + mini-map ----------
const gctx=$('gr').getContext('2d');
function grain(){const im=gctx.createImageData(96,96),d=im.data;for(let i=0;i<d.length;i+=4){d[i]=d[i+1]=d[i+2]=R()*255;d[i+3]=255;}gctx.putImageData(im,0,0);}
let mmOn=true;const mc=$('mm').getContext('2d');
function drawMap(d){const S=7,X=x=>x*S,Z=z=>(z+10)*S;mc.clearRect(0,0,140,140);mc.fillStyle='#8a6a4a';
 colls.forEach(c=>{if(c.x1>-50)mc.fillRect(X(c.x1),Z(c.z1),Math.max(1,(c.x2-c.x1)*S),Math.max(1,(c.z2-c.z1)*S));});
 mc.fillStyle='#ffd24a';items.forEach(i=>mc.fillRect(X(i.m.position.x)-1.5,Z(i.m.position.z)-1.5,3,3));
 if(d<10){mc.fillStyle='#f33';mc.beginPath();mc.arc(X(gs.x),Z(gs.z),3,0,7);mc.fill();}
 mc.fillStyle='#4af';mc.save();mc.translate(X(P.x),Z(P.z));mc.rotate(-P.yaw);mc.beginPath();mc.moveTo(0,-5);mc.lineTo(3.5,4);mc.lineTo(-3.5,4);mc.fill();mc.restore();}

// ---------- World extras: portraits, steam pipes, dripping faucet ----------
const pr=[];
function portrait(x,y,z,ry){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;
 g.add(new THREE.Mesh(new THREE.BoxGeometry(.9,1.2,.06),new THREE.MeshPhongMaterial({color:0x2a1a10})));
 const face=new THREE.Mesh(new THREE.PlaneGeometry(.75,1.05),new THREE.MeshPhongMaterial({color:0x6a5a4a}));face.position.z=.04;g.add(face);
 const eyes=[-.14,.14].map(ex=>{const w=new THREE.Mesh(new THREE.SphereGeometry(.07,10,10),new THREE.MeshBasicMaterial({color:0xeeeeee}));w.position.set(ex,.18,.07);w.scale.z=.4;g.add(w);
  const p=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),new THREE.MeshBasicMaterial({color:0}));g.add(p);return {p,ex};});
 scene.add(g);pr.push({g,eyes});}
portrait(.2,1.8,3,Math.PI/2);portrait(19.7,1.8,-3,-Math.PI/2);
const tmpV=new THREE.Vector3();
function look(){pr.forEach(o=>o.eyes.forEach(e=>{tmpV.set(P.x,P.y+1.6,P.z);o.g.worldToLocal(tmpV);tmpV.x-=e.ex;tmpV.y-=.18;tmpV.z-=.07;tmpV.normalize();e.p.position.set(e.ex+tmpV.x*.03,.18+tmpV.y*.03,.1);}));}
const pipeM=new THREE.MeshPhongMaterial({color:0x777777,shininess:60});
[1.2,8.8].forEach(z=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,9,8),pipeM);p.rotation.z=Math.PI/2;p.position.set(15,1,z);scene.add(p);});
const sc=document.createElement('canvas');sc.width=sc.height=64;
{const g=sc.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);}
const stT=new THREE.CanvasTexture(sc),steam=[];
[[17,2],[13,8]].forEach(([x,z])=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.12,.15,.5,8),pipeM);s.position.set(x,-2.25,z);scene.add(s);
 for(let i=0;i<8;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:stT,transparent:true,depthWrite:false,color:0xffbbbb}));sp.userData={x,z,p:i/8};scene.add(sp);steam.push(sp);}});
box(.2,-5,1.4,-3,0,.8,crateM); // kitchen counter (solid)
const fa=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.5,8),pipeM);fa.position.set(.5,1.05,-4);scene.add(fa);
const sp2=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.25,8),pipeM);sp2.rotation.z=Math.PI/2;sp2.position.set(.62,1.25,-4);scene.add(sp2);
const drop=new THREE.Mesh(new THREE.SphereGeometry(.03,8,8),new THREE.MeshPhongMaterial({color:0x66aaff,shininess:120}));scene.add(drop);
let dp=0;
function world(dt,t){look();
 steam.forEach(s=>{const u=s.userData;u.p=(u.p+dt*.25)%1;s.position.set(u.x+Math.sin(u.p*6+u.x)*.15,-2.2+u.p*2.8,u.z);s.scale.setScalar(.4+u.p*1.2);s.material.opacity=.5*(1-u.p);});
 const o=dp;dp=(dp+dt*1.3)%1;drop.position.set(.74,1.22-.42*dp*dp,-4);if(dp<o&&roomAt(P.x,P.z)==1)tone(1500,.04,'sine',.05);}

// ---------- Main loop ----------
let last=0,fc=0,ft=0,fps=0;
function loop(ms){requestAnimationFrame(loop);const t=ms/1000,dt=Math.min(t-last,.1);last=t;
 fc++;ft+=dt;if(ft>=1){fps=fc;fc=0;ft=0;}
 if(state=='play')update(dt,t);
 if(state=='play')cam.updateMatrixWorld();ren.render(scene,cam);}
showMenu();
requestAnimationFrame(loop);
