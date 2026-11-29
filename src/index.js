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
