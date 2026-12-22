const MAX_BODY = 18_000;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map(); // Best-effort per-isolate limiter; use Turnstile/Durable Objects for stronger controls.
const json = (body, status, origin) => new Response(JSON.stringify(body), {status, headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','access-control-allow-origin':origin||'null','vary':'Origin'}});
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function clean(v,max=4000){return typeof v==='string'?v.trim().slice(0,max):'';}
function limit(ip,now){const old=hits.get(ip)||[];const fresh=old.filter(t=>now-t<WINDOW_MS);if(fresh.length>=MAX_PER_WINDOW)return false;fresh.push(now);if(hits.size>10000){const first=hits.keys().next().value;if(first!==undefined)hits.delete(first);}hits.set(ip,fresh);return true;}
export default {async fetch(request,env){
 const origin=request.headers.get('Origin')||'';const allowed=(env.ALLOWED_ORIGIN||'').split(',').map(x=>x.trim()).filter(Boolean);
 if(request.method==='OPTIONS'){if(!allowed.includes(origin))return new Response(null,{status:403});return new Response(null,{status:204,headers:{'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'Content-Type','access-control-max-age':'86400','vary':'Origin'}});}
 if(request.method!=='POST')return json({error:'Method not allowed'},405,allowed.includes(origin)?origin:'null');
 if(!allowed.includes(origin))return json({error:'Origin not allowed'},403,'null');
 if(!(request.headers.get('content-type')||'').toLowerCase().includes('application/json'))return json({error:'Expected JSON'},415,origin);
 const len=Number(request.headers.get('content-length')||0);if(len>MAX_BODY)return json({error:'Request too large'},413,origin);
 const ip=request.headers.get('CF-Connecting-IP')||'unknown';if(!limit(ip,Date.now()))return json({error:'Слишком много попыток. Попробуйте позже.'},429,origin);
 let data;try{const raw=await request.text();if(raw.length>MAX_BODY)return json({error:'Request too large'},413,origin);data=JSON.parse(raw);}catch{return json({error:'Некорректный JSON'},400,origin);}
 if(clean(data.website,200))return json({ok:true},200,origin); // honeypot
 const name=clean(data.name,80),contact=clean(data.contact,120),service=clean(data.service,120),brief=clean(data.brief,4000),features=Array.isArray(data.features)?data.features.slice(0,15).map(x=>clean(x,100)):[];
 if(!name||!contact||!service||!brief)return json({error:'Заполните обязательные поля.'},400,origin);
 if(!env.TELEGRAM_BOT_TOKEN||!env.TELEGRAM_CHAT_ID||!env.RESEND_API_KEY||!env.CONTACT_EMAIL||!env.FROM_EMAIL)return json({error:'Каналы отправки ещё не настроены.'},503,origin);
 const text=`НОВАЯ ЗАЯВКА — FORMA\n\nИмя: ${name}\nКонтакт: ${contact}\nПроект: ${service}\nФункции: ${features.join(', ')||'не указаны'}\nСтиль: ${clean(data.style,120)||'не указан'}\nБюджет: ${clean(data.budget,100)||'не указан'}\nСрок: ${clean(data.deadline,100)||'не указан'}\nОписание: ${brief}\nРеференс: ${clean(data.reference,500)||'нет'}`;
 const tg=fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:env.TELEGRAM_CHAT_ID,text,disable_web_page_preview:true})}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw new Error('telegram_failed');return true;});
 const html=`<h2>Новая заявка — FORMA</h2><p><b>Имя:</b> ${esc(name)}</p><p><b>Контакт:</b> ${esc(contact)}</p><p><b>Проект:</b> ${esc(service)}</p><p><b>Функции:</b> ${esc(features.join(', ')||'не указаны')}</p><p><b>Стиль:</b> ${esc(clean(data.style,120)||'не указан')}</p><p><b>Бюджет:</b> ${esc(clean(data.budget,100)||'не указан')}</p><p><b>Срок:</b> ${esc(clean(data.deadline,100)||'не указан')}</p><p><b>Описание:</b><br>${esc(brief).replace(/\n/g,'<br>')}</p><p><b>Референс:</b> ${esc(clean(data.reference,500)||'нет')}</p>`;
 const mail=fetch('https://api.resend.com/emails',{method:'POST',headers:{'authorization':`Bearer ${env.RESEND_API_KEY}`,'content-type':'application/json'},body:JSON.stringify({from:env.FROM_EMAIL,to:[env.CONTACT_EMAIL],subject:`FORMA — новая заявка: ${service}`,html,text})}).then(async r=>{if(!r.ok)throw new Error('email_failed');return true;});
 const results=await Promise.allSettled([tg,mail]);const telegram=results[0].status==='fulfilled',email=results[1].status==='fulfilled';
 if(telegram&&email)return json({ok:true,channels:{telegram:true,email:true}},200,origin);
 return json({partial:true,channels:{telegram,email},error:'Не удалось доставить заявку во все каналы.'},207,origin);
}};
