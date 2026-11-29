const ADMIN_HTML = "<!DOCTYPE html>\n<html lang=\"ru\">\n<head>\n<meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>Админ-панель — ВЕБ/ФОРМА</title>\n<style>\n*{box-sizing:border-box}body{margin:0;background:#10110f;color:#f5f5f0;font:15px Arial,sans-serif}\nheader{padding:22px 6%;border-bottom:1px solid #30312c;display:flex;justify-content:space-between;align-items:center}\n.logo{font-size:23px;font-weight:900;color:#c5ff50}main{max-width:1100px;margin:45px auto;padding:0 20px}\nh1{font-size:clamp(30px,5vw,48px);margin:0 0 8px}p{color:#999}\nbutton{border:0;border-radius:9px;padding:11px 15px;background:#c5ff50;color:#111;font-weight:700;cursor:pointer}\n#login{margin:45px auto;max-width:420px;background:#1a1b18;padding:25px;border-radius:16px}\ninput{width:100%;padding:14px;background:#10110f;border:1px solid #41423c;border-radius:9px;color:white;margin:12px 0}\n.lead{background:#1a1b18;border:1px solid #30312c;border-radius:14px;padding:20px;margin:14px 0}\n.meta{color:#a6a69e;font-size:13px}.tag{color:#c5ff50;font-weight:bold}.details{white-space:pre-wrap;line-height:1.55;color:#ddd}\n.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:15px}.secondary{background:#333;color:#fff}\n.hidden{display:none!important}\n</style></head>\n<body>\n<header><div class=\"logo\">ВЕБ/ФОРМА.</div><a href=\"/\" style=\"color:#c5ff50\">← На сайт</a></header>\n<main><h1>Заявки</h1><p>Панель управления входящими заявками</p>\n<section id=\"login\"><h2>Вход администратора</h2><input id=\"password\" type=\"password\" placeholder=\"Пароль администратора\"><button id=\"loginBtn\">Войти</button><p id=\"loginError\"></p></section>\n<section id=\"dashboard\" class=\"hidden\"><button id=\"refresh\">Обновить список</button><div id=\"list\"></div></section>\n</main>\n<script>\nlet adminPassword=\"\";\nconst login=document.getElementById(\"login\"),dashboard=document.getElementById(\"dashboard\"),list=document.getElementById(\"list\");\nasync function load(){\n const r=await fetch(\"/api/admin/leads\",{headers:{\"x-admin-password\":adminPassword}});\n if(!r.ok)throw new Error(\"Неверный пароль или нет доступа\");\n const data=await r.json(); login.classList.add(\"hidden\");dashboard.classList.remove(\"hidden\");\n list.innerHTML=\"\";\n if(!data.leads.length){list.textContent=\"Пока заявок нет.\";return;}\n for(const lead of data.leads){\n  const card=document.createElement(\"article\");card.className=\"lead\";\n  const title=document.createElement(\"h3\");title.textContent=lead.name+\" — \"+lead.type;\n  const meta=document.createElement(\"div\");meta.className=\"meta\";meta.textContent=lead.telegram+\" · \"+lead.created_at;\n  const details=document.createElement(\"p\");details.className=\"details\";details.textContent=lead.details;\n  const state=document.createElement(\"div\");state.className=\"meta tag\";state.textContent=\"Статус: \"+lead.status;\n  const actions=document.createElement(\"div\");actions.className=\"actions\";\n  for(const [status,label] of [[\"new\",\"Новая\"],[\"in_progress\",\"В работе\"],[\"done\",\"Готово\"]]){\n   const b=document.createElement(\"button\");b.className=status===\"new\"?\"secondary\":\"\";\n   b.textContent=label;b.onclick=async()=>{await fetch(\"/api/admin/status\",{method:\"POST\",headers:{\"content-type\":\"application/json\",\"x-admin-password\":adminPassword},body:JSON.stringify({id:lead.id,status})});await load();};\n   actions.append(b);\n  }\n  card.append(title,meta,details,state,actions);list.append(card);\n }\n}\ndocument.getElementById(\"loginBtn\").onclick=async()=>{adminPassword=document.getElementById(\"password\").value;try{await load();}catch(e){document.getElementById(\"loginError\").textContent=e.message;}};\ndocument.getElementById(\"refresh\").onclick=()=>load().catch(e=>alert(e.message));\n</script></body></html>";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });

const clean = (value, max = 2000) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

async function notifyTelegram(env, lead) {
  if (!env.BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return false;
  const message = [
    "🟢 Новая заявка — ВЕБ/ФОРМА",
    "",
    "Имя: " + lead.name,
    "Telegram: " + lead.telegram,
    "Тип сайта: " + lead.type,
    "Описание: " + lead.details
  ].join("\n");
  const response = await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/sendMessage", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: message })
  });
  return response.ok;
}

function authorized(request, env) {
  const expected = env.ADMIN_PASSWORD;
  const supplied = request.headers.get("x-admin-password") || "";
  return Boolean(expected && supplied && supplied === expected);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/admin" || url.pathname === "/admin/") {
      return new Response(ADMIN_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      try {
        await env.DB.prepare("SELECT 1").first();
        return json({ ok: true, database: true });
      } catch {
        return json({ ok: false, database: false }, 503);
      }
    }

    if (url.pathname === "/api/lead" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return json({ success: false, error: "Некорректный JSON" }, 400); }

      const lead = {
        id: crypto.randomUUID(),
        name: clean(body.name, 100),
        telegram: clean(body.telegram, 80),
        type: clean(body.type, 100),
        details: clean(body.details, 3000)
      };

      if (!lead.name || !lead.telegram || !lead.type || !lead.details) {
        return json({ success: false, error: "Заполни все поля" }, 400);
      }
      if (!/^@?[a-zA-Z0-9_]{3,32}$/.test(lead.telegram)) {
        return json({ success: false, error: "Проверь Telegram username" }, 400);
      }

      try {
        await env.DB.prepare(
          "INSERT INTO leads (id, name, telegram, type, details) VALUES (?, ?, ?, ?, ?)"
        ).bind(lead.id, lead.name, lead.telegram, lead.type, lead.details).run();
      } catch {
        return json({ success: false, error: "Не удалось сохранить заявку" }, 500);
      }

      let telegramSent = false;
      try { telegramSent = await notifyTelegram(env, lead); } catch { /* Заявка уже сохранена в базе */ }
      return json({ success: true, telegramSent });
    }

    if (url.pathname === "/api/admin/leads" && request.method === "GET") {
      if (!authorized(request, env)) return json({ error: "Нет доступа" }, 401);
      const result = await env.DB.prepare(
        "SELECT id, name, telegram, type, details, status, created_at FROM leads ORDER BY created_at DESC LIMIT 200"
      ).all();
      return json({ success: true, leads: result.results || [] });
    }

    if (url.pathname === "/api/admin/status" && request.method === "POST") {
      if (!authorized(request, env)) return json({ error: "Нет доступа" }, 401);
      let body;
      try { body = await request.json(); } catch { return json({ error: "Некорректный JSON" }, 400); }
      const id = clean(body.id, 80);
      const status = clean(body.status, 20);
      if (!id || !["new", "in_progress", "done"].includes(status)) return json({ error: "Некорректные данные" }, 400);
      await env.DB.prepare("UPDATE leads SET status = ? WHERE id = ?").bind(status, id).run();
      return json({ success: true });
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "Not found" }, 404);

    return env.ASSETS.fetch(request);
  }
};
