# ВЕБ/ФОРМА для Android

Нативная Android-оболочка сайта ВЕБ/ФОРМА.

## Сборка APK
Откройте каталог `android` в Android Studio или выполните:

```bash
gradle assembleDebug
```

APK появится в `app/build/outputs/apk/debug/app-debug.apk`.

GitHub Actions автоматически собирает debug APK при изменениях в `android/` и прикладывает его как artifact к запуску workflow.

Перед публикацией в RuStore потребуется release-сборка, подпись собственным ключом, проверка правил магазина и тестирование на реальном устройстве.
