import { Audio } from "expo-av";
import { useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { callClaude } from "../src/lib/claude";
import { BRAIN_DUMP_SYSTEM_PROMPT } from "../src/lib/prompts/brain-dump";
import {
  type BrainDumpParsed,
  parseBrainDumpClaudeText,
} from "../src/lib/parse-brain-dump";
import { insertBrainDumpRow } from "../src/lib/persist-dump-sessions";
import { transcribeAudio } from "../src/lib/whisper";

const MIC_START = "Начать запись";
const MIC_STOP = "Остановить запись";

export default function BrainDumpScreen() {
  const router = useRouter();
  const [isRecording, setIsRecording] = useState(false);
  const [lastRecordingUri, setLastRecordingUri] = useState<string | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isClaudeLoading, setIsClaudeLoading] = useState(false);
  const [brainResult, setBrainResult] = useState<BrainDumpParsed | null>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);

  const isPipelineBusy = isTranscribing || isClaudeLoading;

  const setPlaybackForRecording = useCallback(async (allows: boolean) => {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: allows,
      playsInSilentModeIOS: true,
    });
  }, []);

  const runPipeline = useCallback(async (uri: string) => {
    setBrainResult(null);
    setIsTranscribing(true);
    let transcript: string;
    try {
      transcript = await transcribeAudio(uri, {
        fileName: "brain.m4a",
        mimeType: "audio/m4a",
        language: "ru",
      });
    } catch (e) {
      console.error("[brain-dump] transcribe", e);
      Alert.alert(
        "Распознавание",
        "Не удалось превратить речь в текст. Проверь сеть и OpenAI в .env.",
      );
      setIsTranscribing(false);
      return;
    }
    setIsTranscribing(false);
    setIsClaudeLoading(true);
    try {
      const raw = await callClaude(
        BRAIN_DUMP_SYSTEM_PROMPT,
        transcript,
      );
      const parsed = parseBrainDumpClaudeText(raw);
      if (parsed == null) {
        Alert.alert(
          "Формат ответа",
          "Claude прислал не тот JSON. Попробуй ещё раз (или увеличь max_tokens для дампа).",
        );
        return;
      }
      setBrainResult(parsed);
      void insertBrainDumpRow({ rawText: transcript, parsed });
    } catch (e) {
      console.error("[brain-dump] claude", e);
      Alert.alert(
        "Claude",
        "Не удалось обработать дамп. Проверь сеть и ключ Anthropic в .env.",
      );
    } finally {
      setIsClaudeLoading(false);
    }
  }, []);

  const startRecording = useCallback(async () => {
    if (isPipelineBusy) {
      return;
    }
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Нет доступа к микрофону",
        "Разреши запись в настройках устройства.",
      );
      return;
    }
    setLastRecordingUri(null);
    setBrainResult(null);
    try {
      await setPlaybackForRecording(true);
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );
      recordingRef.current = recording;
      setIsRecording(true);
    } catch (e) {
      console.error("[brain-dump] start recording", e);
      Alert.alert("Запись", "Не удалось начать запись.");
      setIsRecording(false);
      await setPlaybackForRecording(false);
    }
  }, [isPipelineBusy, setPlaybackForRecording]);

  const stopRecording = useCallback(async () => {
    const rec = recordingRef.current;
    recordingRef.current = null;
    if (!rec) {
      return;
    }
    setIsRecording(false);
    try {
      await rec.stopAndUnloadAsync();
    } catch (e) {
      console.error("[brain-dump] stop recording", e);
    }
    const uri = rec.getURI();
    if (!uri) {
      Alert.alert("Запись", "Не получили файл записи. Попробуй ещё раз.");
      await setPlaybackForRecording(false);
      return;
    }
    setLastRecordingUri(uri);
    await setPlaybackForRecording(false);
    void runPipeline(uri);
  }, [runPipeline, setPlaybackForRecording]);

  const onMicPress = useCallback(() => {
    if (isPipelineBusy) {
      return;
    }
    if (isRecording) {
      void stopRecording();
    } else {
      void startRecording();
    }
  }, [isPipelineBusy, isRecording, startRecording, stopRecording]);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "left", "right"]}>
      <View className="flex-row items-center border-b border-neutral-200 px-4 py-3">
        <Pressable
          accessibilityLabel="Назад"
          accessibilityRole="button"
          className="active:opacity-60"
          onPress={() => router.back()}
        >
          <Text className="text-base text-neutral-700">← Назад</Text>
        </Pressable>
      </View>
      <ScrollView
        className="flex-1 px-4"
        contentContainerClassName="pb-8 pt-6"
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-2xl font-semibold text-neutral-900">
          Голосовой дамп
        </Text>
        <Text className="mt-2 text-base leading-6 text-neutral-600">
          Скажи всё, что в голове. Потом — Whisper, Claude — 1–2 приоритета, остальное
          в ящик.
        </Text>
        <View className="mt-8 flex-row items-center gap-3">
          <Pressable
            accessibilityLabel={isRecording ? MIC_STOP : MIC_START}
            accessibilityRole="button"
            className={`h-16 w-16 items-center justify-center rounded-full active:opacity-80 ${
              isRecording ? "bg-red-200" : "bg-neutral-200"
            } ${isPipelineBusy ? "opacity-40" : ""}`}
            disabled={isPipelineBusy}
            onPress={onMicPress}
          >
            <Text className="text-3xl" accessibilityElementsHidden>
              {isRecording ? "⏹" : "🎤"}
            </Text>
          </Pressable>
          {isPipelineBusy ? null : isRecording ? (
            <Text className="shrink flex-1 text-sm text-neutral-600">
              Идёт запись. Нажми ⏹, чтобы закончить.
            </Text>
          ) : lastRecordingUri != null && brainResult == null ? (
            <Text className="shrink flex-1 text-sm text-emerald-700">
              Запись сохранена. Обработка…
            </Text>
          ) : brainResult != null ? (
            <Text className="shrink flex-1 text-sm text-emerald-700">Готово.</Text>
          ) : (
            <Text className="shrink flex-1 text-sm text-neutral-500">
              Нажми, чтобы начать говорить.
            </Text>
          )}
        </View>
        {isTranscribing || isClaudeLoading ? (
          <View className="mt-6 flex-row items-center gap-2">
            <ActivityIndicator
              color="#404040"
              size="small"
            />
            <Text className="text-base text-neutral-600">
              {isClaudeLoading ? "Думаю…" : "Преобразуем в текст…"}
            </Text>
          </View>
        ) : null}
        {brainResult != null && !isPipelineBusy ? (
          <View className="mt-8">
            {brainResult.calm_line.trim().length > 0 ? (
              <Text className="text-base leading-6 text-neutral-600">
                {brainResult.calm_line.trim()}
              </Text>
            ) : null}
            <Text className="mb-3 mt-4 text-sm font-medium uppercase text-neutral-500">
              Сейчас важно
            </Text>
            {brainResult.priority_tasks.slice(0, 2).length === 0 ? (
              <Text className="text-base text-neutral-500">
                Не выбрали отдельные шаги — можешь записать ещё раз.
              </Text>
            ) : (
              brainResult.priority_tasks.slice(0, 2).map((task, index) => (
                <View
                  className="mb-3 rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3"
                  key={`priority-${String(index)}`}
                >
                  <Text className="text-lg font-semibold leading-6 text-neutral-900">
                    {task.title}
                  </Text>
                  {task.note != null && task.note.trim().length > 0 ? (
                    <Text className="mt-1.5 text-sm leading-5 text-neutral-600">
                      {task.note.trim()}
                    </Text>
                  ) : null}
                </View>
              ))
            )}
            {brainResult.inbox_tasks.length > 0 ? (
              <Text className="mt-4 text-sm text-neutral-500">
                Ещё {brainResult.inbox_tasks.length} идей убрали в ящик (не
                сейчас).
              </Text>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
