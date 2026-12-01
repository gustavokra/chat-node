const socket = io();
const list = document.querySelector('#messages');
const form = document.querySelector('#form');
const username = document.querySelector('#username');
const message = document.querySelector('#message');
const status = document.querySelector('#status');
const error = document.querySelector('#error');
const button = form.querySelector('button');
const seen = new Set();
function add(row) {
  if (seen.has(row.id)) return;
  seen.add(row.id);
  const bubble = document.createElement('article'); bubble.className='bubble'; bubble.dataset.id=row.id;
  const name=document.createElement('strong'); name.textContent=row.username;
  const time=document.createElement('time'); time.textContent=new Date(row.created_at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  const text=document.createElement('p'); text.textContent=row.message;
  bubble.append(name,time,text);
  const next=[...list.children].find(el=>Number(el.dataset.id)>row.id);
  list.insertBefore(bubble,next||null); list.scrollTop=list.scrollHeight;
}
async function history(){ try { const res=await fetch('/api/messages'); if(!res.ok) throw Error(); (await res.json()).forEach(add); } catch { error.textContent='Não foi possível carregar o histórico.'; } }
socket.on('connect',()=>{status.textContent='Online';button.disabled=false;history();});
socket.on('disconnect',()=>{status.textContent='Offline';button.disabled=true;});
socket.on('message:new',add);
button.disabled=true;
form.addEventListener('submit',e=>{e.preventDefault();error.textContent='';if(!socket.connected)return;button.disabled=true;socket.timeout(5000).emit('message:send',{username:username.value,message:message.value},(err,res)=>{button.disabled=!socket.connected;if(err||!res?.ok){error.textContent=res?.error||'Falha ao enviar.';return;}message.value='';message.focus();});});
