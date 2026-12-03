# ВЕБ/ФОРМА для Android

Нативное Android-приложение с нижней навигацией, главной страницей, портфолио, формой заявки и профилем. Данные портфолио и отправка заявок используют API сайта ВЕБ/ФОРМА.

## Тестовая сборка

В GitHub Actions запускается workflow **Build ВЕБ-ФОРМА apps**. Debug APK доступен в artifacts запуска.

## Релиз для RuStore

Для релизной подписи создай собственный keystore и добавь в Settings → Secrets and variables → Actions следующие GitHub Actions secrets:

- `ANDROID_KEYSTORE_BASE64` — содержимое keystore в Base64;
- `ANDROID_KEYSTORE_PASSWORD` — пароль keystore;
- `ANDROID_KEY_ALIAS` — alias ключа;
- `ANDROID_KEY_PASSWORD` — пароль ключа.

Не добавляй keystore или пароли в репозиторий и не отправляй их в чат. После добавления secrets запусти workflow вручную. Он соберёт подписанные APK и AAB. Для RuStore используй релизный файл и проверь актуальные требования площадки перед отправкой.

Версия приложения: 1.1.0 (versionCode 2).
