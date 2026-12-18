import { WebSocketServer } from 'ws';
import { randomBytes } from 'node:crypto';

const wss = new WebSocketServer({ port: 2567 });
const rooms = new Map();
const clients = new Map();

function send(ws, data) { if (ws.readyState === 1) ws.send(JSON.stringify(data)); }
function broadcast(room, data, except) {
  for (const ws of room.clients) if (ws !== except) send(ws, data);
}
function makeCode() { return randomBytes(3).toString('hex').toUpperCase(); }

wss.on('connection', ws => {
  let roomCode = null, playerId = null;
  ws.on('message', raw => {
    let msg; try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type === 'create' || msg.type === 'join') {
      playerId = String(msg.id || randomBytes(3).toString('hex')).slice(0,24);
      if (msg.type === 'create') {
        roomCode = makeCode();
        while (rooms.has(roomCode)) roomCode = makeCode();
        rooms.set(roomCode, { clients: new Set(), positions: new Map() });
      } else {
        roomCode = String(msg.code || '').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
      }
      const room = rooms.get(roomCode);
      if (!room || room.clients.size >= 8) { send(ws,{type:'error',message:'Sala no disponible'}); roomCode=null; return; }
      room.clients.add(ws); clients.set(ws,{roomCode,playerId});
      send(ws,{type:'joined',code:roomCode,players:room.clients.size});
      for (const [id,p] of room.positions) send(ws,{type:'peer',id,...p});
      broadcast(room,{type:'count',players:room.clients.size},ws);
      return;
    }
    if (msg.type === 'move' && roomCode) {
      const room = rooms.get(roomCode); if (!room) return;
      const p = {x:Number(msg.x)||0,y:Number(msg.y)||0,z:Number(msg.z)||0};
      room.positions.set(playerId,p);
      broadcast(room,{type:'peer',id:playerId,...p},ws);
    }
  });
  ws.on('close',()=>{
    const info=clients.get(ws); if(!info)return;
    const room=rooms.get(info.roomCode);
    if(room){room.clients.delete(ws);room.positions.delete(info.playerId);broadcast(room,{type:'left',id:info.playerId});broadcast(room,{type:'count',players:room.clients.size});if(!room.clients.size)rooms.delete(info.roomCode);}
    clients.delete(ws);
  });
});
console.log('ROOFTOP CRIMINAL multiplayer server listening on :2567');
