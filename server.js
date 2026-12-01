require('dotenv').config();
const express = require('express');
const http = require('node:http');
const path = require('node:path');
const { Pool } = require('pg');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 8192 });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', async (req,res) => { try { await pool.query('SELECT 1'); res.json({status:'ok'}); } catch { res.status(503).json({status:'unavailable'}); } });
app.get('/api/messages', async (req,res) => { try { const {rows} = await pool.query('SELECT * FROM (SELECT id, username, message, created_at FROM messages ORDER BY id DESC LIMIT 100) recent ORDER BY id ASC'); res.json(rows); } catch { res.status(500).json({error:'Não foi possível carregar mensagens'}); } });
io.on('connection', socket => {
  let last = 0;
  socket.on('message:send', async (data, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    const username = typeof data?.username === 'string' ? data.username.trim() : '';
    const message = typeof data?.message === 'string' ? data.message.trim() : '';
    if (!username || username.length > 40 || !message || message.length > 500) return reply({error:'Nome ou mensagem inválidos.'});
    if (Date.now() - last < 1000) return reply({error:'Aguarde um segundo.'});
    last = Date.now();
    try { const {rows} = await pool.query('INSERT INTO messages (username, message) VALUES ($1,$2) RETURNING id, username, message, created_at',[username,message]); io.emit('message:new',rows[0]); reply({ok:true}); } catch (err) { console.error(err); reply({error:'Erro ao salvar mensagem.'}); }
  });
});
async function start() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL não configurada');
  await pool.query(`CREATE TABLE IF NOT EXISTS messages (id SERIAL PRIMARY KEY, username VARCHAR(40) NOT NULL, message VARCHAR(500) NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  server.listen(process.env.PORT || 3000,'0.0.0.0',()=>console.log('Chat iniciado'));
}
start().catch(err=>{ console.error(err); process.exit(1); });
