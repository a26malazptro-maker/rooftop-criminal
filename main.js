import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x071020);
scene.fog = new THREE.FogExp2(0x071020, 0.0085);
const camera = new THREE.PerspectiveCamera(70, innerWidth/innerHeight, .1, 700);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9acbff,0x15101f,1.35));
const moon = new THREE.DirectionalLight(0x9bcaff,2.1);
moon.position.set(-35,70,25); moon.castShadow=true;
moon.shadow.mapSize.set(2048,2048); moon.shadow.camera.left=-100; moon.shadow.camera.right=100; moon.shadow.camera.top=100; moon.shadow.camera.bottom=-100;
scene.add(moon);
const glow = new THREE.PointLight(0x20cdd4,35,100); glow.position.set(0,22,0); scene.add(glow);

const mat=(color,roughness=.8,metalness=.1)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const concrete=mat(0x273446), dark=mat(0x111d2b), glass=new THREE.MeshPhysicalMaterial({color:0x17354b,metalness:.7,roughness:.18,transparent:true,opacity:.8}), road=mat(0x080f1b);
const boxGeo=new THREE.BoxGeometry(1,1,1);
function cube(x,y,z,sx,sy,sz,material,shadow=true){
 const m=new THREE.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;
}
const floor=cube(0,-1.2,0,240,2,240,road,false);
const buildings=[];
function building(x,z,w,d,h,hero=false){
 const baseY=h/2-1;
 const b=cube(x,baseY,z,w,h,d,hero?mat(0x182b3e):concrete);
 cube(x, h-1.0,z,w+.5,1.1,d+.5,dark);
 // Rooftop structures and luminous edge accents
 cube(x-w*.23,h+0.7,z-d*.18,w*.25,1.4,d*.24,dark);
 cube(x+w*.2,h+.12,z+d*.22,w*.18,.25,d*.18,mat(0x1d5260));
 const edgeMat=new THREE.MeshStandardMaterial({color:hero?0x28d9d4:0x31516a,emissive:hero?0x0b777b:0x071b2c,emissiveIntensity:hero?1.8:.35});
 cube(x,h+.08,z,w,.12,.12,edgeMat,false);cube(x,h+.08,z,w,.12,.12,edgeMat,false).position.z=z+d/2;
 // window bands on all four facades
 for(let yy=3;yy<h-2;yy+=3.4){
   for(let xx=-w/2+2;xx<w/2-1;xx+=3.1){
     const wm=new THREE.MeshBasicMaterial({color:Math.random()>.35?0x4b9ba8:0x26374d});
     const win=new THREE.Mesh(boxGeo,wm);win.scale.set(1.25,1.1,.08);win.position.set(x+xx,yy-1,z+d/2+.06);scene.add(win);
     const win2=win.clone();win2.position.z=z-d/2-.06;scene.add(win2);
   }
 }
 buildings.push({x,z,w,d,h});
 return b;
}
// City blocks around a central avenue
for(let gx=-4;gx<=4;gx++)for(let gz=-4;gz<=4;gz++){
 if(gx===0&&gz===0)continue;
 const x=gx*24,z=gz*24;
 if(Math.abs(x)<15 || Math.abs(z)<15) continue;
 const h=12+Math.random()*34;
 building(x,z,13+Math.random()*4,13+Math.random()*4,h);
}
const tower=building(0,0,28,28,62,true);
cube(0,62,0,8,2,8,mat(0x1a4658));
for(let i=0;i<4;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(18+i*2,.09,8,100),new THREE.MeshBasicMaterial({color:0x28d9d4}));ring.rotation.x=Math.PI/2;ring.position.y=20+i*10;scene.add(ring);}

// Atmospheric skyline silhouettes
for(let i=0;i<90;i++){
 const x=(Math.random()-.5)*210,z=(Math.random()-.5)*210;
 if(Math.abs(x)<38&&Math.abs(z)<38)continue;
 const h=8+Math.random()*48;cube(x,h/2-1,z,5+Math.random()*9,h,5+Math.random()*9,mat(0x101c2c),false);
}
// Rooftop collectible cores
const loot=[];
const coreGeo=new THREE.IcosahedronGeometry(.8,1);
const coreMat=new THREE.MeshStandardMaterial({color:0x6ffff1,emissive:0x18cdbf,emissiveIntensity:2.5,metalness:.35,roughness:.2});
const spots=[[-24,22, -24],[24,18,-24],[-48,28,0],[48,20,24],[-24,15,48],[24,32,48],[48,26,-48],[-48,18,-48]];
for(const [x,y,z] of spots){
 const g=new THREE.Group();const c=new THREE.Mesh(coreGeo,coreMat);c.castShadow=true;g.add(c);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(1.25,.035,8,48),new THREE.MeshBasicMaterial({color:0x42fff0}));halo.rotation.x=Math.PI/2;g.add(halo);
 g.position.set(x,y,z);scene.add(g);loot.push({group:g,taken:false});
}

// Player capsule approximation
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.95,6,10),mat(0x172b3b,.5,.3));body.position.y=1.05;body.castShadow=true;player.add(body);
const visor=new THREE.Mesh(new THREE.SphereGeometry(.31,16,12),new THREE.MeshStandardMaterial({color:0x51e9e0,emissive:0x0c5d61,emissiveIntensity:1.1,metalness:.7,roughness:.15}));
visor.scale.set(1,.75,.6);visor.position.set(0,1.85,.26);player.add(visor);
const light=new THREE.PointLight(0x36e9de,2,6);light.position.set(0,2,0);player.add(light);
player.position.set(0,63.3,17);

let yaw=0,pitch=-.22,velocityY=0,onGround=true,started=false,money=0,collected=0,jumpLevel=1,speedLevel=1;
const keys={};
const ui={money:document.querySelector('#money'),loot:document.querySelector('#loot'),level:document.querySelector('#level'),progress:document.querySelector('#progress'),prompt:document.querySelector('#prompt'),message:document.querySelector('#message')};
function say(t){ui.message.textContent=t;ui.message.style.opacity=1;clearTimeout(say.timer);say.timer=setTimeout(()=>ui.message.style.opacity=0,2600)}
function updateHud(){ui.money.textContent='$'+money.toLocaleString('es-ES');ui.loot.textContent=`${collected} / 5`;ui.progress.style.width=Math.min(100,collected/5*100)+'%';ui.level.textContent=`SALTO ${jumpLevel} · VELOCIDAD ${speedLevel}`;document.querySelector('#mission-title').textContent=collected>=5?'Objetivo completado':'Ecos en las alturas';document.querySelector('#mission-text').textContent=collected>=5?'Lleva tu botín a la torre central para canjearlo.':'Recoge 5 núcleos luminosos repartidos por los tejados.'}
updateHud();
function nearestAction(){
 let best=Infinity,action=null;
 const towerDist=player.position.distanceTo(new THREE.Vector3(0,63,0));
 if(towerDist<13){best=towerDist;action='tower'}
 return {best,action};
}
function interact(){
 const {best,action}=nearestAction();
 if(action==='tower'&&best<13){
   if(collected>=5){money+=500+collected*100;collected=0;loot.forEach(l=>{l.taken=false;l.group.visible=true});say('¡Canje completado! +$1.000. Mejora desbloqueada.');}
   else if(money>=400){money-=400;jumpLevel++;say('Salto mejorado. ¡Alcanza nuevos tejados!');}
   else say('TORRE CENTRAL: reúne 5 núcleos o consigue $400 para mejorar tu salto.');
   updateHud();
 }else say('Explora los tejados y busca los núcleos brillantes.');
}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE'&&started)interact();if(e.code==='Space')e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('click',()=>{if(started)renderer.domElement.requestPointerLock?.()});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0022;pitch=Math.max(-.8,Math.min(.35,pitch-e.movementY*.0018));}});
document.querySelector('#start').onclick=()=>{started=true;document.querySelector('#intro').classList.add('hidden');renderer.domElement.requestPointerLock?.();say('Bienvenido a la ciudad. ¡Buena suerte!')};
document.addEventListener('pointerlockchange',()=>{if(started&&document.pointerLockElement!==renderer.domElement){}});
document.querySelector('#room-toggle').onclick=()=>document.querySelector('#room-panel').classList.toggle('hidden');
document.querySelector('#close-room').onclick=()=>document.querySelector('#room-panel').classList.add('hidden');

// Multiplayer room relay. The server relays positions only; gameplay rewards remain local in this prototype.
let socket=null,roomCode=null,myId=Math.random().toString(36).slice(2,8),peers=new Map();
function connectServer(){
 if(socket&&socket.readyState===1)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const proto=location.protocol==='https:'?'wss':'ws';socket=new WebSocket(`${proto}://${location.hostname}:2567`);
  socket.onopen=()=>{document.querySelector('#room-status').textContent='Servidor: conectado';resolve()};
  socket.onerror=()=>{document.querySelector('#room-status').textContent='No se pudo conectar. Inicia el servidor.';reject()};
  socket.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.type==='joined'){roomCode=m.code;document.querySelector('#room-code').value=m.code;document.querySelector('#room-status').textContent=`Sala ${m.code} · ${m.players} jugador(es)`;say('Conectado a la sala '+m.code)}
   if(m.type==='peer'){let p=peers.get(m.id);if(!p){p=new THREE.Mesh(new THREE.CapsuleGeometry(.45,1,5,8),mat(0xffc66b));scene.add(p);peers.set(m.id,p)}p.position.set(m.x,m.y,m.z)}
   if(m.type==='left'){if(peers.has(m.id)){scene.remove(peers.get(m.id));peers.delete(m.id)}}
   if(m.type==='count')document.querySelector('#room-status').textContent=`Sala ${roomCode||''} · ${m.players} jugador(es)`;
  };
 });
}
async function enterRoom(code){try{await connectServer();socket.send(JSON.stringify({type:'join',code,id:myId}));}catch{}}
document.querySelector('#create-room').onclick=async()=>{try{await connectServer();socket.send(JSON.stringify({type:'create',id:myId}));}catch{}};
document.querySelector('#join-room').onclick=()=>enterRoom(document.querySelector('#room-code').value.trim().toUpperCase());
let lastNet=0;
function sendPosition(t){if(socket?.readyState===1&&roomCode&&t-lastNet>80){socket.send(JSON.stringify({type:'move',id:myId,x:player.position.x,y:player.position.y,z:player.position.z}));lastNet=t;}}

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
 loot.forEach(l=>{if(l.taken)return;l.group.rotation.y+=dt*.9;l.group.position.y+=Math.sin(t*2+l.group.position.x)*dt*.25;if(player.position.distanceTo(l.group.position)<2.2){l.taken=true;l.group.visible=false;collected++;money+=100;say('Núcleo conseguido · +$100');updateHud();}});
 if(started){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  let move=new THREE.Vector3();
  if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);
  if(move.lengthSq()>0){move.normalize();const sp=(keys.ShiftLeft?15:9)*speedLevel;player.position.addScaledVector(move,sp*dt);player.rotation.y=Math.atan2(move.x,move.z);}
  if(keys.Space&&onGround){velocityY=10.5+(jumpLevel-1)*1.3;onGround=false;}
  velocityY-=24*dt;player.position.y+=velocityY*dt;
  // Rooftop landing surfaces
  let ground=-.2;
  for(const b of buildings){if(Math.abs(player.position.x-b.x)<b.w/2+.35&&Math.abs(player.position.z-b.z)<b.d/2+.35)ground=Math.max(ground,b.h+.15);}
  if(player.position.y<=ground){player.position.y=ground;velocityY=0;onGround=true;}
  player.position.x=THREE.MathUtils.clamp(player.position.x,-108,108);player.position.z=THREE.MathUtils.clamp(player.position.z,-108,108);
  const desired=new THREE.Vector3(player.position.x+Math.sin(yaw)*10,player.position.y+5.4+pitch*5,player.position.z+Math.cos(yaw)*10);
  camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(player.position.x,player.position.y+1.25,player.position.z);
  const near=nearestAction();ui.prompt.style.display=near.action&&near.best<13?'block':'none';
  sendPosition(t*1000);
 }else{camera.position.set(0,72,105);camera.lookAt(0,25,0);}
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
