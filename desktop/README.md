# ВЕБ/ФОРМА для Windows

Desktop-приложение на Electron открывает официальную веб-платформу ВЕБ/ФОРМА в отдельном окне Windows.

## Локальный запуск

```bash
npm install
npm start
```

## Сборка установщика

```bash
npm install
npm run dist
```

Готовый установщик появится в `dist/`. GitHub Actions также собирает Windows x64 NSIS installer и прикладывает EXE как artifact.

Приложение использует защищённые настройки Electron: Node.js API отключён для веб-страницы, включены context isolation и sandbox. Внешние ссылки открываются в браузере по умолчанию.


Сборка Windows запускается через GitHub Actions на Windows runner. В репозитории удалены резервные файлы с завершающей точкой в имени, которые Git for Windows не может checkout-ить.
