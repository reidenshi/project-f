# Tasks: MVP Tier 1 — Core Mechanic
_Источник: Продуктовая сессия 21.04.2026_
_Создано: 21.04.2026_

## Прогресс: 27/27 задач выполнено

---

## 1.0 Инициализация проекта
- [x] 1.1 Создать Expo проект: `npx create-expo-app focuscompanion --template blank-typescript`
- [x] 1.2 Установить зависимости: `nativewind`, `expo-router`, `@supabase/supabase-js`, `@anthropic-ai/sdk`, `openai`
- [x] 1.3 Настроить NativeWind (tailwind.config.js + babel.config.js)
- [x] 1.4 Настроить Expo Router (app/_layout.tsx)
- [x] 1.5 Создать .env файл с переменными (без значений — только ключи)
- [x] 1.6 Создать структуру папок: /src/lib, /src/components, /src/hooks, /src/types, /src/lib/prompts

## 2.0 Supabase настройка
- [x] 2.1 Создать файл /src/lib/supabase.ts с клиентом
- [x] 2.2 Создать SQL для таблиц tasks, sos_sessions, brain_dumps (файл /docs/schema.sql)
- [x] 2.3 Настроить типы TypeScript из схемы (/src/types/database.ts)

## 3.0 AI клиенты
- [x] 3.1 Создать /src/lib/claude.ts с функцией callClaude()
- [x] 3.2 Создать /src/lib/whisper.ts с функцией transcribeAudio()
- [x] 3.3 Написать промпт SOS: /src/lib/prompts/sos-protocol.ts
- [x] 3.4 Написать промпт дробилки: /src/lib/prompts/microstep.ts
- [x] 3.5 Написать промпт brain dump: /src/lib/prompts/brain-dump.ts

## 4.0 SOS экран (главная фича)
- [x] 4.1 Создать /app/sos.tsx — базовая структура экрана
- [x] 4.2 Добавить большую кнопку «Я застрял» на главный экран (/app/(tabs)/index.tsx)
- [x] 4.3 Поле ввода текста на SOS экране
- [x] 4.4 Кнопка микрофона (интеграция с Whisper)
- [x] 4.5 Подключить callClaude() к SOS экрану
- [x] 4.6 Экран показа ответа (одна строка, большой шрифт)

## 5.0 Brain Dump
- [x] 5.1 Создать /app/brain-dump.tsx
- [x] 5.2 Кнопка записи аудио (Expo AV)
- [x] 5.3 Прогресс-индикатор «думаю...» пока Claude обрабатывает
- [x] 5.4 Показ 1-2 приоритетных задач после дампа

## 6.0 Тестирование
- [x] 6.1 Проверить SOS flow на iOS симуляторе
- [x] 6.2 Проверить Brain Dump (голос) на реальном устройстве
- [x] 6.3 Проверить сохранение данных в Supabase
