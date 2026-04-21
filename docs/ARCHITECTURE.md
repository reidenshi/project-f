# 🏗️ FocusCompanion — Architecture

_Обновляй этот файл при каждом архитектурном изменении_

## Экраны и навигация

```
app/
├── (tabs)/
│   ├── index.tsx          — «Сегодня»: 1 главная задача + SOS кнопка
│   ├── focus.tsx          — Фокус-сессия: таймер + микрошаги
│   └── evening.tsx        — Вечерний разбор (разблокировано позже)
├── sos.tsx                — SOS экран: ввод хаоса → один шаг
├── brain-dump.tsx         — Голосовой дамп → парсинг задач
└── _layout.tsx            — Root layout с Supabase провайдером
```

## Потоки данных

### SOS Flow
```
Пользователь нажимает SOS
→ /app/sos.tsx открывается
→ Ввод текста или голоса
→ Голос: Whisper API → текст
→ Claude (sos-protocol prompt) → одно микродействие
→ Показываем ответ
→ Сохраняем sos_session в Supabase
→ Таймер 3 минуты → пуш-уведомление
```

### Brain Dump Flow
```
Пользователь нажимает микрофон
→ /app/brain-dump.tsx
→ Запись аудио (Expo AV)
→ Whisper API → текст
→ Claude (brain-dump prompt) → структурированный JSON задач
→ Сохраняем в brain_dumps
→ Показываем 1-2 приоритетные задачи
```

## Переменные окружения (.env)
```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_ANTHROPIC_API_KEY=
EXPO_PUBLIC_OPENAI_API_KEY=
```

## Ключевые решения

| Решение | Почему |
|---|---|
| Expo Managed Workflow | Быстрый старт, не нужен Xcode/Android Studio для разработки |
| NativeWind вместо StyleSheet | Быстрее писать, ближе к Tailwind из веба |
| Claude sonnet (не opus) | Быстрее и дешевле, достаточно для коротких ответов |
| max_tokens: 150 | Принципиально короткие ответы — продуктовое решение |
| Supabase Auth | Встроенный auth + RLS, не нужен отдельный сервер |
