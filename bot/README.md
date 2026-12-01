# ВЕБ/ФОРМА. — Telegram bot

Python-бот открывает существующий сайт в Telegram Mini App.

## Переменные окружения

- `BOT_TOKEN2` — токен, полученный у @BotFather. Не добавляй его в GitHub и не отправляй в публичные чаты.
- `WEB_APP_URL` — адрес Mini App (по умолчанию уже указан в `main.py`).

## Локальный запуск

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
export BOT_TOKEN2="твой_токен"  # Windows PowerShell: $env:BOT_TOKEN2="твой_токен"
python main.py
```

Бот использует long polling, поэтому отдельный webhook и домен для Python-бота не нужны. Сайт остаётся на Cloudflare Workers. Сам Python-процесс нужно запустить на хостинге, который поддерживает постоянно работающие Python-приложения.
