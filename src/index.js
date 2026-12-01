const ADMIN_HTML = "<!DOCTYPE html>\n<html lang=\"ru\"><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Админ-панель — ВЕБ/ФОРМА</title>\n<style>\n*{box-sizing:border-box}body{margin:0;background:#10110f;color:#f5f5f0;font:15px Arial,sans-serif}header{padding:22px 6%;border-bottom:1px solid #30312c;display:flex;justify-content:space-between;align-items:center}.logo{font-size:23px;font-weight:900;color:#c5ff50}main{max-width:1100px;margin:40px auto;padding:0 20px}h1{font-size:clamp(30px,5vw,46px);margin:0 0 8px}h2{margin-top:0}p,.muted{color:#999}button{border:0;border-radius:9px;padding:11px 15px;background:#c5ff50;color:#111;font-weight:700;cursor:pointer}button:disabled{opacity:.5}input,textarea{width:100%;padding:13px;background:#10110f;border:1px solid #41423c;border-radius:9px;color:white;margin:8px 0;font:inherit}textarea{min-height:90px;resize:vertical}.panel,.lead,.work{background:#1a1b18;border:1px solid #30312c;border-radius:14px;padding:20px;margin:14px 0}.hidden{display:none!important}.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:25px 0}.secondary{background:#333;color:#fff}.danger{background:#9e3434;color:white}.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.meta{color:#aaa;font-size:13px}.tag{color:#c5ff50;font-weight:bold}.details{white-space:pre-wrap;line-height:1.55;color:#ddd}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.work img{width:100%;height:150px;object-fit:cover;border-radius:9px;background:#292a26}.work h3{margin-bottom:6px}label{display:block;margin-top:10px;color:#ccc}.formgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}\n</style></head><body>\n<header><div class=\"logo\">ВЕБ/ФОРМА.</div><a href=\"/\" style=\"color:#c5ff50\">← На сайт</a></header><main>\n<h1>Панель управления</h1><p>Заявки и портфолио в одном месте.</p>\n<section id=\"login\" class=\"panel\"><h2>Вход администратора</h2><input id=\"password\" type=\"password\" placeholder=\"Пароль администратора\"><button id=\"loginBtn\">Войти</button><p id=\"loginError\"></p></section>\n<section id=\"dashboard\" class=\"hidden\"><div class=\"tabs\"><button data-tab=\"leads\">Заявки</button><button data-tab=\"portfolio\" class=\"secondary\">Портфолио</button><button id=\"refresh\" class=\"secondary\">Обновить</button></div>\n<section id=\"leadsTab\"><div id=\"leadsList\"></div></section>\n<section id=\"portfolioTab\" class=\"hidden\"><div class=\"panel\"><h2 id=\"formTitle\">Добавить работу</h2><form id=\"workForm\"><input type=\"hidden\" id=\"workId\"><div class=\"formgrid\"><label>Название<input id=\"workTitle\" required maxlength=\"120\"></label><label>Категория<input id=\"workCategory\" maxlength=\"80\" placeholder=\"Лендинг, магазин...\"></label><label>Ссылка на изображение<input id=\"workImage\" type=\"url\" placeholder=\"https://...\"></label><label>Ссылка на проект<input id=\"workUrl\" type=\"url\" placeholder=\"https://...\"></label></div><label>Описание<textarea id=\"workDescription\" maxlength=\"1500\"></textarea></label><div class=\"actions\"><button type=\"submit\">Сохранить работу</button><button type=\"button\" id=\"cancelEdit\" class=\"secondary\">Очистить</button></div><p id=\"workMessage\"></p></form></div><div id=\"portfolioList\" class=\"grid\"></div></section>\n</section></main>\n<script>\nlet adminPassword=\"\";\nconst $=id=>document.getElementById(id);\nasync function api(path,options={}){const r=await fetch(path,{...options,headers:{\"content-type\":\"application/json\",\"x-admin-password\":adminPassword,...options.headers}});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||\"Ошибка запроса\");return d}\nfunction showTab(tab){$(\"leadsTab\").classList.toggle(\"hidden\",tab!==\"leads\");$(\"portfolioTab\").classList.toggle(\"hidden\",tab!==\"portfolio\");document.querySelectorAll(\"[data-tab]\").forEach(b=>b.className=b.dataset.tab===tab?\"\":\"secondary\")}\nasync function loadLeads(){const d=await api(\"/api/admin/leads\");const root=$(\"leadsList\");root.replaceChildren();if(!d.leads.length){root.textContent=\"Пока заявок нет.\";return}for(const lead of d.leads){const card=document.createElement(\"article\");card.className=\"lead\";const h=document.createElement(\"h3\");h.textContent=lead.name+\" — \"+lead.type;const meta=document.createElement(\"div\");meta.className=\"meta\";meta.textContent=lead.telegram+\" · \"+lead.created_at;const desc=document.createElement(\"p\");desc.className=\"details\";desc.textContent=lead.details;const state=document.createElement(\"p\");state.className=\"tag\";state.textContent=\"Статус: \"+({new:\"Новая\",in_progress:\"В работе\",done:\"Готово\"}[lead.status]||lead.status);const actions=document.createElement(\"div\");actions.className=\"actions\";for(const [status,label] of [[\"new\",\"Новая\"],[\"in_progress\",\"В работе\"],[\"done\",\"Готово\"]]){const b=document.createElement(\"button\");b.className=\"secondary\";b.textContent=label;b.onclick=async()=>{try{await api(\"/api/admin/status\",{method:\"POST\",body:JSON.stringify({id:lead.id,status})});await loadLeads()}catch(e){alert(e.message)}};actions.append(b)}const del=document.createElement(\"button\");del.className=\"danger\";del.textContent=\"Удалить заявку\";del.onclick=async()=>{if(!confirm(\"Точно удалить эту заявку?\"))return;try{await api(\"/api/admin/lead/delete\",{method:\"POST\",body:JSON.stringify({id:lead.id})});await loadLeads()}catch(e){alert(e.message)}};actions.append(del);card.append(h,meta,desc,state,actions);root.append(card)}}\nfunction clearWork(){$(\"workForm\").reset();$(\"workId\").value=\"\";$(\"formTitle\").textContent=\"Добавить работу\";$(\"workMessage\").textContent=\"\"}\nasync function loadPortfolio(){const d=await api(\"/api/admin/portfolio\");const root=$(\"portfolioList\");root.replaceChildren();if(!d.items.length){root.textContent=\"Портфолио пока пустое — добавь первую работу выше.\";return}for(const item of d.items){const card=document.createElement(\"article\");card.className=\"work\";if(item.image_url){const img=document.createElement(\"img\");img.src=item.image_url;img.alt=item.title;img.loading=\"lazy\";card.append(img)}const h=document.createElement(\"h3\");h.textContent=item.title;const cat=document.createElement(\"div\");cat.className=\"meta\";cat.textContent=item.category||\"Без категории\";const desc=document.createElement(\"p\");desc.textContent=item.description;const actions=document.createElement(\"div\");actions.className=\"actions\";const edit=document.createElement(\"button\");edit.className=\"secondary\";edit.textContent=\"Изменить\";edit.onclick=()=>{$(\"workId\").value=item.id;$(\"workTitle\").value=item.title;$(\"workCategory\").value=item.category;$(\"workImage\").value=item.image_url;$(\"workUrl\").value=item.project_url;$(\"workDescription\").value=item.description;$(\"formTitle\").textContent=\"Редактировать работу\";window.scrollTo({top:0,behavior:\"smooth\"})};const del=document.createElement(\"button\");del.className=\"danger\";del.textContent=\"Удалить\";del.onclick=async()=>{if(!confirm(\"Удалить работу из портфолио?\"))return;try{await api(\"/api/admin/portfolio/delete\",{method:\"POST\",body:JSON.stringify({id:item.id})});await loadPortfolio()}catch(e){alert(e.message)}};actions.append(edit,del);card.append(h,cat,desc,actions);if(item.project_url){const a=document.createElement(\"a\");a.href=item.project_url;a.target=\"_blank\";a.rel=\"noopener\";a.textContent=\"Открыть проект\";a.style.color=\"#c5ff50\";card.append(a)}root.append(card)}}\nasync function refresh(){await Promise.all([loadLeads(),loadPortfolio()])}\n$(\"loginBtn\").onclick=async()=>{adminPassword=$(\"password\").value;try{await refresh();$(\"login\").classList.add(\"hidden\");$(\"dashboard\").classList.remove(\"hidden\")}catch(e){$(\"loginError\").textContent=e.message}};\n$(\"refresh\").onclick=()=>refresh().catch(e=>alert(e.message));document.querySelectorAll(\"[data-tab]\").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));$(\"cancelEdit\").onclick=clearWork;\n$(\"workForm\").onsubmit=async e=>{e.preventDefault();const id=$(\"workId\").value;const payload={id,title:$(\"workTitle\").value,category:$(\"workCategory\").value,description:$(\"workDescription\").value,image_url:$(\"workImage\").value,project_url:$(\"workUrl\").value};try{await api(\"/api/admin/portfolio/save\",{method:\"POST\",body:JSON.stringify(payload)});clearWork();$(\"workMessage\").textContent=\"Работа сохранена!\";await loadPortfolio()}catch(err){$(\"workMessage\").textContent=err.message}};\n</script></body></html>";

const json = (data, status = 200) => new Response(JSON.stringify(data), {status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const clean = (v,max=2000) => typeof v==="string" ? v.trim().slice(0,max) : "";

const b64url = bytes => { let s=""; for(const b of bytes)s+=String.fromCharCode(b); return btoa(s).replace(/=/g,"").replaceAll("+","-").replaceAll("/","_"); };
const fromB64url = s => Uint8Array.from(atob(s.replaceAll("-","+").replaceAll("_","/")+"=".repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
const hex = bytes => [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");
const randomToken = (n=32) => {const a=new Uint8Array(n);crypto.getRandomValues(a);return b64url(a)};
async function passwordHash(password,salt=randomToken(16)){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:fromB64url(salt),iterations:100000},key,256);return salt+"."+b64url(new Uint8Array(bits))}
async function passwordVerify(password,stored){const [salt]=stored.split(".");if(!salt)return false;const candidate=await passwordHash(password,salt);const a=candidate.split(".")[1],b=stored.split(".")[1]||"";return a.length===b.length&&a===b}
async function sha256(value){return hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)))}
function cookieValue(request,name){const raw=request.headers.get("Cookie")||"";for(const part of raw.split(";")){const i=part.indexOf("=");if(i>0&&part.slice(0,i).trim()===name)return part.slice(i+1).trim()}return ""}
function sameOrigin(request){const origin=request.headers.get("Origin");if(!origin)return true;try{return new URL(origin).host===new URL(request.url).host&&new URL(origin).protocol==="https:"}catch{return false}}
async function currentSession(request,env){const token=cookieValue(request,"__Host-wf_session");if(!token)return null;const sid=await sha256(token);const row=await env.DB.prepare("SELECT users.id,users.email,users.display_name,users.created_at,sessions.id AS session_id FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.id=? AND sessions.expires_at>datetime('now')").bind(sid).first();if(!row)return null;return {id:row.id,email:row.email,name:row.display_name,createdAt:row.created_at,sessionId:row.session_id}}
function sessionCookie(token,maxAge=2592000){return "__Host-wf_session="+token+"; Path=/; Max-Age="+maxAge+"; HttpOnly; Secure; SameSite=Lax"}
async function createSession(userId,env){const token=randomToken(32),sid=await sha256(token);await env.DB.prepare("INSERT INTO sessions (id,user_id,expires_at) VALUES (?,?,datetime('now','+30 days'))").bind(sid,userId).run();return token}
function publicUser(user){return {id:user.id,email:user.email,name:user.name,createdAt:user.createdAt}}
async function bumpAuthAttempts(request,env){
 const ip=request.headers.get("CF-Connecting-IP")||"unknown";
 const now=Math.floor(Date.now()/1000);
 const row=await env.DB.prepare("SELECT count,window_started FROM login_attempts WHERE ip=?").bind(ip).first();
 if(!row||now-Number(row.window_started)>=900){
  await env.DB.prepare("INSERT INTO login_attempts (ip,count,window_started) VALUES (?,1,?) ON CONFLICT(ip) DO UPDATE SET count=1,window_started=excluded.window_started").bind(ip,now).run();
  return false;
 }
 if(Number(row.count)>=10)return true;
 await env.DB.prepare("UPDATE login_attempts SET count=count+1 WHERE ip=?").bind(ip).run();
 return false;
}
async function clearAuthAttempts(request,env){
 const ip=request.headers.get("CF-Connecting-IP")||"unknown";
 await env.DB.prepare("DELETE FROM login_attempts WHERE ip=?").bind(ip).run();
}

const oauthProviders={
 google:{id:"GOOGLE_CLIENT_ID",secret:"GOOGLE_CLIENT_SECRET",authorize:"https://accounts.google.com/o/oauth2/v2/auth",token:"https://oauth2.googleapis.com/token",userinfo:"https://openidconnect.googleapis.com/v1/userinfo",scope:"openid email profile"},
 yandex:{id:"YANDEX_CLIENT_ID",secret:"YANDEX_CLIENT_SECRET",authorize:"https://oauth.yandex.ru/authorize",token:"https://oauth.yandex.ru/token",userinfo:"https://login.yandex.ru/info?format=json",scope:"login:info login:email"},
 vk:{id:"VK_CLIENT_ID",authorize:"https://id.vk.ru/authorize",token:"https://id.vk.ru/oauth2/auth",userinfo:"https://id.vk.ru/oauth2/user_info",scope:""}
};
async function pkceChallenge(verifier){return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier))))}
function oauthRedirect(provider,ok=false){return Response.redirect(new URL(ok?"/?auth=success#home":"/?auth_error=oauth#home","https://webforma-site.ikoryabochkin.workers.dev"),302)}
async function oauthStart(request,env,provider){
 const cfg=oauthProviders[provider];if(!cfg||!env[cfg.id]||(provider!=="vk"&&!env[cfg.secret]))return oauthRedirect(provider,false);
 const state=randomToken(24),verifier=randomToken(48),challenge=await pkceChallenge(verifier);
 const url=new URL(cfg.authorize);url.searchParams.set("client_id",env[cfg.id]);url.searchParams.set("redirect_uri",new URL("/api/auth/"+provider+"/callback",request.url).href);url.searchParams.set("response_type","code");url.searchParams.set("state",state);
 if(provider==="google"){url.searchParams.set("scope",cfg.scope);url.searchParams.set("prompt","select_account");url.searchParams.set("access_type","online")}
 if(provider==="yandex"){url.searchParams.set("scope",cfg.scope);url.searchParams.set("code_challenge",challenge);url.searchParams.set("code_challenge_method","S256")}
 if(provider==="vk"){url.searchParams.set("scope",cfg.scope);url.searchParams.set("code_challenge",challenge);url.searchParams.set("code_challenge_method","S256")}
 return new Response(null,{status:302,headers:{location:url.href,"set-cookie":"__Host-wf_oauth_"+provider+"="+state+"."+verifier+"; Path=/; Max-Age=600; HttpOnly; Secure; SameSite=Lax","cache-control":"no-store"}});
}
async function oauthCallback(request,env,provider){
 const cfg=oauthProviders[provider],url=new URL(request.url),code=url.searchParams.get("code"),state=url.searchParams.get("state"),saved=cookieValue(request,"__Host-wf_oauth_"+provider).split(".");
 if(!cfg)return oauthRedirect(provider,false);
 if(url.searchParams.get("error")){console.error("OAuth provider returned an error:",provider,url.searchParams.get("error"));return oauthRedirect(provider,false)}
 if(!code||!state||saved.length!==2||state!==saved[0])return oauthRedirect(provider,false);
 const redirectUri=new URL("/api/auth/"+provider+"/callback",request.url).href;
 let tokenRes,token;
 if(provider==="vk"){
  const tokenUrl=new URL(cfg.token);tokenUrl.searchParams.set("grant_type","authorization_code");tokenUrl.searchParams.set("client_id",env[cfg.id]);tokenUrl.searchParams.set("redirect_uri",redirectUri);tokenUrl.searchParams.set("code_verifier",saved[1]);tokenUrl.searchParams.set("state",state);
  const deviceId=url.searchParams.get("device_id");if(deviceId)tokenUrl.searchParams.set("device_id",deviceId);
  tokenRes=await fetch(tokenUrl,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({code})});
  token=await tokenRes.json();if(!tokenRes.ok||!token.access_token||token.state!==state)throw new Error("VK ID token exchange failed or state mismatch");
 }else{
  const form=new URLSearchParams({grant_type:"authorization_code",code,client_id:env[cfg.id],redirect_uri:redirectUri});
  if(provider!=="yandex")form.set("client_secret",env[cfg.secret]);
  if(provider!=="google")form.set("code_verifier",saved[1]);
  tokenRes=await fetch(cfg.token,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:form});
  token=await tokenRes.json();if(!tokenRes.ok||!token.access_token)throw new Error("OAuth token exchange failed: "+provider);
 }
 let profile;
 if(provider==="google"){const r=await fetch(cfg.userinfo,{headers:{authorization:"Bearer "+token.access_token}});profile=await r.json();if(!r.ok||!profile.sub)throw new Error("Google profile failed")}
 if(provider==="yandex"){const r=await fetch(cfg.userinfo,{headers:{authorization:"OAuth "+token.access_token}});profile=await r.json();if(!r.ok||!profile.id)throw new Error("Yandex profile failed")}
 if(provider==="vk"){const infoUrl=new URL(cfg.userinfo);infoUrl.searchParams.set("client_id",env[cfg.id]);const r=await fetch(infoUrl,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({access_token:token.access_token})});profile=await r.json();if(!r.ok||!profile.user)throw new Error("VK profile failed");profile=profile.user}
 const providerId=String(profile.sub||profile.id||profile.user_id||"");if(!providerId)throw new Error("OAuth provider returned no user ID");
 let linked=await env.DB.prepare("SELECT users.id,users.email,users.display_name,users.created_at FROM oauth_accounts JOIN users ON users.id=oauth_accounts.user_id WHERE oauth_accounts.provider=? AND oauth_accounts.provider_user_id=?").bind(provider,providerId).first();
 let user;
 if(linked){user={id:linked.id,email:linked.email,name:linked.display_name,createdAt:linked.created_at}}
 else{
  const id=crypto.randomUUID(),email="oauth-"+provider+"-"+providerId+"@accounts.webforma.invalid",name=clean(profile.name||[profile.first_name,profile.last_name].filter(Boolean).join(" ")||profile.login||provider,60)||"Пользователь";
  const hash=await passwordHash(randomToken(32));
  await env.DB.prepare("INSERT INTO users (id,email,display_name,password_hash) VALUES (?,?,?,?)").bind(id,email,name,hash).run();
  await env.DB.prepare("INSERT INTO oauth_accounts (id,provider,provider_user_id,user_id) VALUES (?,?,?,?)").bind(crypto.randomUUID(),provider,providerId,id).run();
  user={id,email,name,createdAt:new Date().toISOString()};
 }
 const session=await createSession(user.id,env);
 const headers=new Headers({location:"/?auth=success#home","cache-control":"no-store"});headers.append("set-cookie",sessionCookie(session));headers.append("set-cookie","__Host-wf_oauth_"+provider+"=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax");return new Response(null,{status:302,headers});
}

async function authRoute(request,env,path){
 const oauthMatch=path.match(/^\/api\/auth\/(google|yandex|vk)(?:\/callback)?$/);
 if(oauthMatch&&request.method==="GET"){const provider=oauthMatch[1];return path.endsWith("/callback")?oauthCallback(request,env,provider):oauthStart(request,env,provider)}
 if(path==="/api/auth/providers"&&request.method==="GET")return json({success:true,providers:Object.fromEntries(Object.entries(oauthProviders).map(([k,v])=>[k,Boolean(env[v.id]&&(k==="vk"||env[v.secret]))]))});
 if(path==="/api/auth/me"&&request.method==="GET"){const u=await currentSession(request,env);return json({success:true,user:u?publicUser(u):null})}
 if(path==="/api/auth/logout"&&request.method==="POST"){if(!sameOrigin(request))return json({error:"Недопустимый источник запроса"},403);const token=cookieValue(request,"__Host-wf_session");if(token)await env.DB.prepare("DELETE FROM sessions WHERE id=?").bind(await sha256(token)).run();return new Response(JSON.stringify({success:true}),{headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","set-cookie":sessionCookie("",0)}})}
 if((path==="/api/auth/register"||path==="/api/auth/login")&&request.method==="POST"){
  if(!sameOrigin(request))return json({error:"Недопустимый источник запроса"},403);
  if(await bumpAuthAttempts(request,env))return json({error:"Слишком много попыток. Подожди 15 минут и попробуй снова."},429);
  let b;try{b=await request.json()}catch{return json({error:"Некорректный JSON"},400)}
  const email=clean(b.email,254).toLowerCase(),password=typeof b.password==="string"?b.password:"";
  if(!email.includes("@")||email.includes(" ")||email.lastIndexOf(".")<email.indexOf("@")+2||email.endsWith("."))return json({error:"Укажи корректную электронную почту"},400);
  if(password.length<10||password.length>128)return json({error:"Пароль должен содержать от 10 до 128 символов"},400);
  let user;
  if(path.endsWith("/register")){
   const name=clean(b.name,60);if(name.length<2)return json({error:"Имя должно содержать хотя бы 2 символа"},400);
   const id=crypto.randomUUID(),stored=await passwordHash(password);
   try{await env.DB.prepare("INSERT INTO users (id,email,display_name,password_hash) VALUES (?,?,?,?)").bind(id,email,name,stored).run()}catch{return json({error:"Аккаунт с такой почтой уже существует"},409)}
   user={id,email,name,createdAt:new Date().toISOString()};
  }else{
   const row=await env.DB.prepare("SELECT id,email,display_name,password_hash,created_at FROM users WHERE email=?").bind(email).first();
   if(!row||!(await passwordVerify(password,row.password_hash)))return json({error:"Неверная почта или пароль"},401);
   user={id:row.id,email:row.email,name:row.display_name,createdAt:row.created_at};
  }
  const token=await createSession(user.id,env);
  await clearAuthAttempts(request,env);
  return new Response(JSON.stringify({success:true,user:publicUser(user)}),{headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","set-cookie":sessionCookie(token)}});
 }
 return null;
}

function authorized(request,env){const expected=env.ADMIN_PASSWORD;const supplied=request.headers.get("x-admin-password")||"";return Boolean(expected&&supplied&&supplied===expected)}
async function notifyTelegram(env,lead){
 if(!env.BOT_TOKEN||!env.TELEGRAM_CHAT_ID)return false;
 const message=["🟢 Новая заявка — ВЕБ/ФОРМА","","Имя: "+lead.name,"Telegram: "+lead.telegram,"Тип сайта: "+lead.type,"Описание: "+lead.details].join("\n");
 const r=await fetch("https://api.telegram.org/bot"+env.BOT_TOKEN+"/sendMessage",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chat_id:env.TELEGRAM_CHAT_ID,text:message})});
 return r.ok;
}


const TELEGRAM_WEBHOOK_PATH = "/api/telegram-webhook-9d4c7f2a6b1e4d8c";
const TELEGRAM_APP_URL = "https://webforma-site.ikoryabochkin.workers.dev";
const tgEscape = value => String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
async function telegramApi(token, method, payload) {
 const response = await fetch("https://api.telegram.org/bot"+token+"/"+method, {
  method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify(payload)
 });
 const data = await response.json().catch(()=>({}));
 if(!response.ok || !data.ok) throw new Error("Telegram API "+method+" failed");
 return data.result;
}
function telegramMenu() {
 return {inline_keyboard:[
  [{text:"🚀 Открыть сайт",web_app:{url:TELEGRAM_APP_URL}}],
  [{text:"🧩 Услуги",callback_data:"services"},{text:"💼 Портфолио",callback_data:"portfolio"}],
  [{text:"📝 Оставить заявку",callback_data:"order"}],
  [{text:"❓ FAQ",callback_data:"faq"},{text:"📨 Контакты",callback_data:"contact"}]
 ]};
}
const TELEGRAM_FAQ_ITEMS = {
 price:{question:"💳 Сколько стоит сайт?",answer:"Стоимость зависит от типа сайта, количества страниц и нужных функций. После обсуждения задачи подготовим понятное предложение."},
 time:{question:"⏱ Сколько длится разработка?",answer:"Срок зависит от объёма проекта. Небольшой сайт обычно можно подготовить быстрее, а сложный проект требует больше времени. Срок согласуем заранее."},
 mobile:{question:"📱 Будет ли сайт работать на телефоне?",answer:"Да! Мы делаем адаптивную версию, чтобы сайт удобно открывался на смартфонах, планшетах и компьютерах."},
 start:{question:"🚀 Как заказать сайт?",answer:"Нажми «Оставить заявку» в меню бота и ответь на несколько вопросов. Мы получим описание и свяжемся с тобой в Telegram."}
};
function telegramFaqKeyboard(openId=null) {
 const rows=Object.entries(TELEGRAM_FAQ_ITEMS).map(([id,item])=>[{text:(openId===id?"⌃ ":"⌄ ")+item.question,callback_data:"faq_"+id+(openId===id?"_close":"_open")}]);
 rows.push([{text:"🏠 Главное меню",callback_data:"faq_home"}]);
 return {inline_keyboard:rows};
}
function telegramFaqText(openId=null) {
 let text="❓ <b>Частые вопросы</b>\\n\\nНажми на стрелочку рядом с вопросом — ответ раскроется прямо здесь.";
 for(const [id,item] of Object.entries(TELEGRAM_FAQ_ITEMS)){
  text+="\\n\\n<b>"+item.question+"</b>";
  if(openId===id)text+="\\n"+item.answer;
 }
 return text;
}
async function telegramSend(env,chatId,text,extra={}) {
 return telegramApi(env.BOT_TOKEN2,"sendMessage",{chat_id:chatId,text,parse_mode:"HTML",reply_markup:telegramMenu(),...extra});
}
async function telegramEdit(env,message,text,replyMarkup=telegramMenu()) {
 try {
  return await telegramApi(env.BOT_TOKEN2,"editMessageText",{chat_id:message.chat.id,message_id:message.message_id,text,parse_mode:"HTML",reply_markup:replyMarkup,disable_web_page_preview:true});
 } catch(error) {
  if(String(error?.message||"").includes("message is not modified"))return null;
  throw error;
 }
}

async function telegramShowPortfolio(env,chatId,message=null) {
 const rows=await env.DB.prepare("SELECT title,category,description,project_url FROM portfolio ORDER BY sort_order ASC,created_at DESC LIMIT 5").all();
 const items=rows.results||[];
 let output;
 if(!items.length) output="💼 <b>Портфолио пока пополняется.</b>\n\nА пока можешь посмотреть сайт — там появятся новые проекты.";
 else {
  const lines=items.map((item,i)=>{
   let s=(i+1)+". <b>"+tgEscape(item.title)+"</b>";
   if(item.category)s+=" · "+tgEscape(item.category);
   if(item.description)s+="\n"+tgEscape(item.description.slice(0,350));
   if(item.project_url&&/^https:\/\//i.test(item.project_url))s+="\n<a href=\""+tgEscape(item.project_url)+"\">Открыть проект ↗</a>";
   return s;
  });
  output="💼 <b>Избранные работы ВЕБ/ФОРМА.</b>\n\n"+lines.join("\n\n")+"\n\nБольше проектов — на сайте.";
 }
 return message?telegramEdit(env,message,output):telegramSend(env,chatId,output);
}

async function telegramBeginOrder(env,chatId,message=null) {
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS telegram_bot_state (chat_id TEXT PRIMARY KEY, step TEXT NOT NULL, name TEXT DEFAULT '', telegram TEXT DEFAULT '', project_type TEXT DEFAULT '', details TEXT DEFAULT '', updated_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
 await env.DB.prepare("INSERT INTO telegram_bot_state (chat_id,step) VALUES (?,'name') ON CONFLICT(chat_id) DO UPDATE SET step='name',name='',telegram='',project_type='',details='',updated_at=CURRENT_TIMESTAMP").bind(String(chatId)).run();
 const prompt="📝 <b>Давай обсудим твой проект!</b>\n\nКак к тебе обращаться? Напиши имя.\n\nВ любой момент можно отменить командой /cancel.";
 return message?telegramEdit(env,message,prompt):telegramSend(env,chatId,prompt);
}
async function telegramHandleOrderStep(env,message,state) {
 const chatId=message.chat.id;
 const value=clean(message.text,3000);
 if(!value)return telegramSend(env,chatId,"Напиши ответ текстом, пожалуйста. Или отправь /cancel для отмены.");
 if(state.step==="name"){
  if(value.length<2)return telegramSend(env,chatId,"Имя слишком короткое. Напиши, пожалуйста, как к тебе обращаться.");
  await env.DB.prepare("UPDATE telegram_bot_state SET name=?,step='telegram',updated_at=CURRENT_TIMESTAMP WHERE chat_id=?").bind(value.slice(0,100),String(chatId)).run();
  const username=message.from?.username||"";
  if(username){
   await env.DB.prepare("UPDATE telegram_bot_state SET telegram=?,step='type',updated_at=CURRENT_TIMESTAMP WHERE chat_id=?").bind("@"+username,String(chatId)).run();
   return telegramSend(env,chatId,"Приятно познакомиться, "+tgEscape(value)+"! 👋\n\nКакой сайт тебе нужен? Например: лендинг, интернет-магазин, сайт компании или что-то другое.");
  }
  return telegramSend(env,chatId,"Отлично! Теперь напиши свой Telegram username, например @username, чтобы мы могли ответить.");
 }
 if(state.step==="telegram"){
  const username=value.replace(/^@/,"");
  if(!/^[a-zA-Z0-9_]{3,32}$/.test(username))return telegramSend(env,chatId,"Проверь username. Нужен формат @username (3–32 символа).");
  await env.DB.prepare("UPDATE telegram_bot_state SET telegram=?,step='type',updated_at=CURRENT_TIMESTAMP WHERE chat_id=?").bind("@"+username,String(chatId)).run();
  return telegramSend(env,chatId,"Супер! Какой сайт тебе нужен? Например: лендинг, интернет-магазин, сайт компании или что-то другое.");
 }
 if(state.step==="type"){
  await env.DB.prepare("UPDATE telegram_bot_state SET project_type=?,step='details',updated_at=CURRENT_TIMESTAMP WHERE chat_id=?").bind(value.slice(0,100),String(chatId)).run();
  return telegramSend(env,chatId,"Расскажи немного о задаче: какие разделы или функции нужны, какой стиль нравится, есть ли примеры? Чем подробнее, тем лучше.");
 }
 if(state.step==="details"){
  const lead={id:crypto.randomUUID(),name:state.name,telegram:state.telegram,type:state.project_type,details:value.slice(0,3000)};
  await env.DB.prepare("INSERT INTO leads (id,name,telegram,type,details) VALUES (?,?,?,?,?)").bind(lead.id,lead.name,lead.telegram,lead.type,lead.details).run();
  await env.DB.prepare("DELETE FROM telegram_bot_state WHERE chat_id=?").bind(String(chatId)).run();
  let notified=false;try{notified=await notifyTelegram(env,lead)}catch(error){console.error("TELEGRAM_LEAD_NOTIFY",error)}
  return telegramSend(env,chatId,"✅ <b>Заявка отправлена!</b>\n\nСпасибо, "+tgEscape(lead.name)+"! Мы получили описание проекта и свяжемся с тобой в Telegram.\n\n"+(notified?"Уведомление о заявке отправлено.":"Заявка сохранена на сайте.")+"\n\nМожешь также открыть сайт и посмотреть портфолио.");
 }
 await env.DB.prepare("DELETE FROM telegram_bot_state WHERE chat_id=?").bind(String(chatId)).run();
 return telegramSend(env,chatId,"Начнём заново. Нажми «Оставить заявку» в меню.");
}
async function handleTelegramWebhook(request,env) {
 if(request.method!=="POST")return json({error:"Method not allowed"},405);
 if(!env.BOT_TOKEN2)return json({error:"Bot token is not configured"},503);
 let update;try{update=await request.json()}catch{return json({error:"Invalid update"},400)}
 try{
  if(update.callback_query){
   const q=update.callback_query,chatId=q.message?.chat?.id,data=clean(q.data,40),message=q.message;
   await telegramApi(env.BOT_TOKEN2,"answerCallbackQuery",{callback_query_id:q.id});
   if(!chatId||!message)return json({ok:true});
   if(data==="services")return await telegramEdit(env,message,"🧩 <b>Услуги ВЕБ/ФОРМА.</b>\n\n• Лендинги и сайты-визитки\n• Корпоративные сайты\n• Интернет-магазины\n• Дизайн и адаптация под телефон\n• Формы заявок и интеграции\n\nРасскажи о задаче — подберём подходящее решение.");
   if(data==="portfolio")return await telegramShowPortfolio(env,chatId,message);
   if(data==="order")return await telegramBeginOrder(env,chatId,message);
   if(data==="faq"||data==="faq_back")return await telegramEdit(env,message,telegramFaqText(),telegramFaqKeyboard());
   if(data==="faq_home")return await telegramEdit(env,message,"Главное меню ВЕБ/ФОРМА. 👇");
   const faqMatch=data.match(/^faq_(price|time|mobile|start)_(open|close)$/);
   if(faqMatch){const id=faqMatch[1],openId=faqMatch[2]==="open"?id:null;return await telegramEdit(env,message,telegramFaqText(openId),telegramFaqKeyboard(openId));}
   if(data==="contact")return await telegramEdit(env,message,"📨 <b>Связаться с ВЕБ/ФОРМА.</b>\n\nОставь заявку прямо здесь — мы ответим в Telegram. Или открой сайт и воспользуйся формой обратной связи.");
   return await telegramEdit(env,message,"Главное меню ВЕБ/ФОРМА. 👇");
  }
  const message=update.message;
  if(!message?.chat?.id)return json({ok:true});
  const chatId=message.chat.id,text=clean(message.text,3000);
  if(text.startsWith("/cancel")){
   await env.DB.prepare("DELETE FROM telegram_bot_state WHERE chat_id=?").bind(String(chatId)).run();
   await telegramSend(env,chatId,"Оформление заявки отменено. Если понадобится — я здесь! 👌");
   return json({ok:true});
  }
  if(text.startsWith("/start")){
   const name=tgEscape(message.from?.first_name||"");
   await telegramSend(env,chatId,"Привет"+(name?", "+name:"")+"! 👋\n\nДобро пожаловать в <b>ВЕБ/ФОРМА.</b>\n\nЯ помогу посмотреть услуги и проекты, ответить на вопросы или отправить заявку. А сам сайт открывается прямо внутри Telegram — жми кнопку ниже. 🚀");
   return json({ok:true});
  }
  if(text.startsWith("/app")){await telegramSend(env,chatId,"Открывай ВЕБ/ФОРМА. прямо в Telegram 👇");return json({ok:true})}
  if(text.startsWith("/services")){await telegramSend(env,chatId,"🧩 <b>Наши услуги</b>\n\nЛендинги, корпоративные сайты, интернет-магазины, адаптивный дизайн и интеграции.");return json({ok:true})}
  if(text.startsWith("/portfolio")){await telegramShowPortfolio(env,chatId);return json({ok:true})}
  if(text.startsWith("/order")){await telegramBeginOrder(env,chatId);return json({ok:true})}
  if(text.startsWith("/help")){await telegramSend(env,chatId,"<b>Помощь по боту ВЕБ/ФОРМА.</b>\n\n/start — главное меню\n/app — открыть сайт\n/services — услуги\n/portfolio — портфолио\n/order — оставить заявку\n/cancel — отменить заявку\n/help — эта подсказка");return json({ok:true})}
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS telegram_bot_state (chat_id TEXT PRIMARY KEY, step TEXT NOT NULL, name TEXT DEFAULT '', telegram TEXT DEFAULT '', project_type TEXT DEFAULT '', details TEXT DEFAULT '', updated_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
  const state=await env.DB.prepare("SELECT step,name,telegram,project_type,details FROM telegram_bot_state WHERE chat_id=?").bind(String(chatId)).first();
  if(state){await telegramHandleOrderStep(env,message,state);return json({ok:true})}
  await telegramSend(env,chatId,"Я пока не понял сообщение. Выбери действие в меню — помогу разобраться 🙂");
  return json({ok:true});
 }catch(error){console.error("TELEGRAM_WEBHOOK_ERROR",error?.stack||error);return json({ok:false},200)}
}
async function registerTelegramBot(env,origin) {
 const result=await telegramApi(env.BOT_TOKEN2,"setWebhook",{url:origin+TELEGRAM_WEBHOOK_PATH,allowed_updates:["message","callback_query"]});
 await telegramApi(env.BOT_TOKEN2,"setMyCommands",{commands:[
  {command:"start",description:"Главное меню"},
  {command:"app",description:"Открыть сайт"},
  {command:"services",description:"Посмотреть услуги"},
  {command:"portfolio",description:"Посмотреть портфолио"},
  {command:"order",description:"Оставить заявку"},
  {command:"cancel",description:"Отменить заявку"},
  {command:"help",description:"Помощь"}
 ]});
 await telegramApi(env.BOT_TOKEN2,"setChatMenuButton",{menu_button:{type:"web_app",text:"Открыть сайт",web_app:{url:TELEGRAM_APP_URL}}});
 await telegramApi(env.BOT_TOKEN2,"setMyDescription",{description:"Официальный бот ВЕБ/ФОРМА. — услуги по созданию сайтов, портфолио, ответы на вопросы и заявки прямо в Telegram."});
 await telegramApi(env.BOT_TOKEN2,"setMyShortDescription",{short_description:"Сайты, портфолио и заявки ВЕБ/ФОРМА. 🚀"});
 return result;
}

async function serveSite(request,env){
 const response=await env.ASSETS.fetch(request);
 const type=response.headers.get("content-type")||"";
 if(!type.includes("text/html"))return response;
 let html=await response.text();
 if(!html.includes('class="social-auth"')){
  const styles=".social-auth{margin:18px 0 4px}.social-divider{display:flex;align-items:center;gap:12px;color:var(--muted);font-size:11px;margin:12px 0}.social-divider:before,.social-divider:after{content:'';height:1px;background:var(--line);flex:1}.social-buttons{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.social-btn{display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--text);font-size:12px;font-weight:750;text-decoration:none}.social-btn b{font-size:16px}.social-g{color:#4285f4}.social-y{color:#fc3f1d}.social-v{color:#2787f5}.social-note{font-size:10px;color:var(--muted);margin:8px 0 0;text-align:center}";
  html=html.replace("</style></head>",""+styles+"</style></head>");
  html=html.replace('<form id="authForm">','<div class="social-auth" aria-label="Вход через внешние аккаунты"><div class="social-divider"><span>или продолжить через</span></div><div class="social-buttons"><a class="social-btn" href="/api/auth/google"><b class="social-g">G</b>Google</a><a class="social-btn" href="/api/auth/yandex"><b class="social-y">Я</b>Яндекс</a><a class="social-btn" href="/api/auth/vk"><b class="social-v">vk</b>VK</a></div><p class="social-note" id="socialNote">Внешний вход доступен после настройки ключей провайдеров.</p></div><form id="authForm">');
  html=html.replace("checkAuth();","const oauthQuery=new URLSearchParams(location.search);if(oauthQuery.has('auth_error')){openAuth('login');document.getElementById('authStatus').textContent='Вход через внешний сервис пока не настроен или был отменён.';document.getElementById('authStatus').classList.add('auth-status-error')}checkAuth();");
 }
 // Исправляем верхний отступ первого экрана независимо от версии статических assets.
 if(!html.includes("webforma-hero-gap-fix")){
  html=html.replace("</style></head>", "/* webforma-hero-gap-fix */ #main{margin:0!important;padding:0!important} #home{margin:0!important;padding:0!important;scroll-margin-top:74px} #home>.hero{margin:0!important;padding:10px 0 60px!important;min-height:0!important;height:auto!important} #home>.hero>.wrap{margin:0 auto!important;padding:0!important;transform:none!important} #home>.hero .tag{margin:0!important} @media(max-width:800px){#home>.hero{padding-top:8px!important}} @media(max-width:520px){#home>.hero{padding-top:6px!important}}</style></head>");
 }
 if(!html.includes("wf-analytics-tracker")){
  const tracker='<script id="wf-analytics-tracker">(function(){try{if(navigator.doNotTrack==="1")return;var payload={path:location.pathname,referrer:document.referrer||""};if(navigator.sendBeacon){navigator.sendBeacon("/api/analytics/visit",new Blob([JSON.stringify(payload)],{type:"application/json"}))}else{fetch("/api/analytics/visit",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload),keepalive:true}).catch(function(){})}}catch(e){}})();</script>';
  html=html.replace("</body>",tracker+"</body>");
 }

 // FAQ inside the website and Telegram Mini App uses the same native accordion.
 if(!html.includes('id="faq"'))html=html.replace('<section class="section"><div class="wrap faq">','<section class="section" id="faq"><div class="wrap faq">');
 if(!html.includes("wf-faq-accordion")){
  const faqStyle=`/* wf-faq-accordion */
.faq details{overflow:hidden}
.faq details summary{display:flex;align-items:center;justify-content:space-between;gap:16px;list-style:none}
.faq details summary::-webkit-details-marker{display:none}
.faq details summary:after{content:""!important;display:block;flex:0 0 10px;width:10px;height:10px;margin:0 4px 5px 12px;border-right:2px solid var(--accent);border-bottom:2px solid var(--accent);background:none!important;transform:rotate(45deg);transition:transform .32s cubic-bezier(.22,1,.36,1)!important}
.faq details[open] summary:after{transform:rotate(225deg);background:none!important}
.faq details .faq-answer{display:grid;grid-template-rows:0fr;transition:grid-template-rows .42s cubic-bezier(.22,1,.36,1)}
.faq details .faq-answer-inner{min-height:0;overflow:hidden}
.faq details.faq-expanded .faq-answer{grid-template-rows:1fr}
.faq details .faq-answer p{padding-top:0}
.faq details.faq-expanded .faq-answer p{padding-top:12px}
`;
  html=html.replace("</style>",faqStyle+"</style>");
 }
 return new Response(html,{status:response.status,statusText:response.statusText,headers:response.headers});
}

export default {async fetch(request,env){
 const url=new URL(request.url),path=url.pathname;
 if(path==="/api/telegram-register-6c8a4f2e91b74d0a"&&request.method==="GET"){
  if(!env.BOT_TOKEN2)return json({ok:false,error:"BOT_TOKEN2 is not configured in this Worker"},503);
  try{
   const result=await registerTelegramBot(env,url.origin);
   return json({ok:true,description:"Telegram bot webhook, commands and menu registered",result});
  }catch(error){console.error("TELEGRAM_BOT_SETUP",error);return json({ok:false,error:"Telegram bot setup failed. Check BOT_TOKEN2 and Worker deployment."},502)}
 }
 if(path===TELEGRAM_WEBHOOK_PATH)return handleTelegramWebhook(request,env);
 if(path==="/admin"||path==="/admin/")return env.ASSETS.fetch(new Request(new URL("/admin.html",request.url),{headers:request.headers}));
 if(path==="/api/health"&&request.method==="GET"){try{await env.DB.prepare("SELECT 1").first();return json({ok:true,database:true})}catch{return json({ok:false,database:false},503)}}
 if(path==="/api/portfolio"&&request.method==="GET"){try{const r=await env.DB.prepare("SELECT id,title,category,description,image_url,project_url FROM portfolio ORDER BY sort_order ASC,created_at DESC LIMIT 60").all();return json({success:true,items:r.results||[]})}catch{return json({success:false,items:[]},500)}}
 if(path.startsWith("/api/auth/")){try{const response=await authRoute(request,env,path);if(response)return response;return json({error:"Not found"},404)}catch(error){console.error("AUTH_ROUTE_ERROR",error?.stack||error);return json({error:"Сервис авторизации временно недоступен. Попробуй ещё раз позже."},500)}}
 if(path==="/api/analytics/visit"&&request.method==="POST"){
  let body={};try{body=await request.json()}catch{return json({error:"Invalid JSON"},400)}
  const pathName=clean(body.path,300)||"/",referrer=clean(body.referrer,500),country=clean(request.headers.get("CF-IPCountry")||"XX",2);
  let visitor=cookieValue(request,"__Host-wf_visitor");const headers={"cache-control":"no-store"};
  if(!/^[A-Za-z0-9_-]{32,64}$/.test(visitor)){visitor=randomToken(24);headers["set-cookie"]="__Host-wf_visitor="+visitor+"; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax"}
  const visitorHash=await sha256(visitor),day=new Date().toISOString().slice(0,10),now=new Date().toISOString();
  try{
   await env.DB.prepare("INSERT INTO analytics_daily (day,visitor_hash,views,country,referrer,last_path,last_seen) VALUES (?,?,1,?,?,?,?) ON CONFLICT(day,visitor_hash) DO UPDATE SET views=analytics_daily.views+1,country=excluded.country,referrer=CASE WHEN excluded.referrer<>'' THEN excluded.referrer ELSE analytics_daily.referrer END,last_path=excluded.last_path,last_seen=excluded.last_seen").bind(day,visitorHash,country,referrer,pathName,now).run();
   await env.DB.prepare("INSERT INTO analytics_pages_daily (day,visitor_hash,path,views) VALUES (?,?,?,1) ON CONFLICT(day,visitor_hash,path) DO UPDATE SET views=analytics_pages_daily.views+1").bind(day,visitorHash,pathName).run();
   return new Response(JSON.stringify({success:true}),{headers:{...headers,"content-type":"application/json; charset=utf-8"}});
  }catch(error){console.error("ANALYTICS_WRITE_ERROR",error);return json({success:false},503)}
 }
 if(path==="/api/lead"&&request.method==="POST"){
  let b;try{b=await request.json()}catch{return json({success:false,error:"Некорректный JSON"},400)}
  if(clean(b.website,200))return json({success:true,telegramSent:false});
  const lead={id:crypto.randomUUID(),name:clean(b.name,100),telegram:clean(b.telegram,80),type:clean(b.type,100),details:clean(b.details,3000)};
  if(!lead.name||!lead.telegram||!lead.type||!lead.details)return json({success:false,error:"Заполни все поля"},400);
  if(!/^@?[a-zA-Z0-9_]{3,32}$/.test(lead.telegram))return json({success:false,error:"Проверь Telegram username"},400);
  try{await env.DB.prepare("INSERT INTO leads (id,name,telegram,type,details) VALUES (?,?,?,?,?)").bind(lead.id,lead.name,lead.telegram,lead.type,lead.details).run()}catch{return json({success:false,error:"Не удалось сохранить заявку"},500)}
  let telegramSent=false;try{telegramSent=await notifyTelegram(env,lead)}catch{}return json({success:true,telegramSent});
 }
 if(path.startsWith("/api/admin/")){
  if(!authorized(request,env))return json({error:"Нет доступа"},401);
  if(path==="/api/admin/analytics"&&request.method==="GET"){
   const requested=Number(url.searchParams.get("days")||30),days=Math.max(7,Math.min(90,Number.isFinite(requested)?Math.floor(requested):30));
   const summary=await env.DB.prepare("SELECT COALESCE(SUM(views),0) AS pageviews,COUNT(DISTINCT visitor_hash) AS unique_visitors FROM analytics_daily WHERE day>=date('now',?)").bind("-"+(days-1)+" days").first();
   const series=await env.DB.prepare("SELECT day,SUM(views) AS views,COUNT(*) AS visitors FROM analytics_daily WHERE day>=date('now',?) GROUP BY day ORDER BY day").bind("-"+(days-1)+" days").all();
   const countries=await env.DB.prepare("SELECT country,COUNT(DISTINCT visitor_hash) AS visitors FROM analytics_daily WHERE day>=date('now',?) GROUP BY country ORDER BY visitors DESC LIMIT 8").bind("-"+(days-1)+" days").all();
   const pages=await env.DB.prepare("SELECT path,SUM(views) AS views FROM analytics_pages_daily WHERE day>=date('now',?) GROUP BY path ORDER BY views DESC LIMIT 8").bind("-"+(days-1)+" days").all();
   return json({success:true,days,summary:summary||{pageviews:0,unique_visitors:0},series:series.results||[],countries:countries.results||[],pages:pages.results||[]});
  }
  if(path==="/api/admin/leads"&&request.method==="GET"){const r=await env.DB.prepare("SELECT id,name,telegram,type,details,status,created_at FROM leads ORDER BY created_at DESC LIMIT 200").all();return json({success:true,leads:r.results||[]})}
  if(path==="/api/admin/status"&&request.method==="POST"){let b;try{b=await request.json()}catch{return json({error:"Некорректный JSON"},400)}const id=clean(b.id,80),status=clean(b.status,20);if(!id||!["new","in_progress","done"].includes(status))return json({error:"Некорректные данные"},400);await env.DB.prepare("UPDATE leads SET status=? WHERE id=?").bind(status,id).run();return json({success:true})}
  if(path==="/api/admin/lead/delete"&&request.method==="POST"){let b;try{b=await request.json()}catch{return json({error:"Некорректный JSON"},400)}const id=clean(b.id,80);if(!id)return json({error:"Не указан ID"},400);await env.DB.prepare("DELETE FROM leads WHERE id=?").bind(id).run();return json({success:true})}
  if(path==="/api/admin/portfolio"&&request.method==="GET"){const r=await env.DB.prepare("SELECT id,title,category,description,image_url,project_url,sort_order,created_at FROM portfolio ORDER BY sort_order ASC,created_at DESC").all();return json({success:true,items:r.results||[]})}
  if(path==="/api/admin/portfolio/save"&&request.method==="POST"){let b;try{b=await request.json()}catch{return json({error:"Некорректный JSON"},400)}const id=clean(b.id,80)||crypto.randomUUID(),title=clean(b.title,120),category=clean(b.category,80),description=clean(b.description,1500),image=clean(b.image_url,1000),project=clean(b.project_url,1000);if(!title)return json({error:"Укажи название работы"},400);for(const v of [image,project])if(v&&!/^https:\/\//i.test(v))return json({error:"Ссылки должны начинаться с https://"},400);await env.DB.prepare("INSERT INTO portfolio (id,title,category,description,image_url,project_url) VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,category=excluded.category,description=excluded.description,image_url=excluded.image_url,project_url=excluded.project_url").bind(id,title,category,description,image,project).run();return json({success:true,id})}
  if(path==="/api/admin/portfolio/delete"&&request.method==="POST"){let b;try{b=await request.json()}catch{return json({error:"Некорректный JSON"},400)}const id=clean(b.id,80);if(!id)return json({error:"Не указан ID"},400);await env.DB.prepare("DELETE FROM portfolio WHERE id=?").bind(id).run();return json({success:true})}
  return json({error:"Not found"},404);
 }
 if(path.startsWith("/api/"))return json({error:"Not found"},404);
 return serveSite(request,env);
}};