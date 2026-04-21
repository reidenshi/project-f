import { Audio } from "expo-av";
import { useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { callClaude } from "../src/lib/claude";
import { SOS_PROTOCOL_SYSTEM_PROMPT } from "../src/lib/prompts/sos-protocol";
import { insertSosSessionRow } from "../src/lib/persist-dump-sessions";
import { transcribeAudio } from "../src/lib/whisper";

const MIC_LABEL_RECORD = "Записать голос";
const MIC_LABEL_STOP = "Остановить запись и распознать";

function appendTranscription(prev: string, next: string): string {
  const a = prev.trim();
  const b = next.trim();
  if (!a) {
    return b;
  }
  if (!b) {
    return a;
  }
  return `${a}\n\n${b}`;
}

export default function SosScreen() {
  const router = useRouter();
  const [chaosText, setChaosText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isClaudeLoading, setIsClaudeLoading] = useState(false);
  const recordingRef = useRef<Audio.Recording | null>(null);

  const canRequestStep =
    chaosText.trim().length > 0 &&
    !isRecording &&
    !isTranscribing &&
    !isClaudeLoading;

  const setPlaybackForRecording = useCallback(async (allows: boolean) => {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: allows,
      playsInSilentModeIOS: true,
    });
  }, []);

  const startRecording = useCallback(async () => {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Нет доступа к микрофону",
        "Разреши запись в настройках устройства.",
      );
      return;
    }
    try {
      await setPlaybackForRecording(true);
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );
      recordingRef.current = recording;
      setIsRecording(true);
    } catch (e) {
      console.error("[sos] start recording", e);
      Alert.alert("Запись", "Не удалось начать запись.");
      setIsRecording(false);
      await setPlaybackForRecording(false);
    }
  }, [setPlaybackForRecording]);

  const stopRecordingAndTranscribe = useCallback(async () => {
    const rec = recordingRef.current;
    recordingRef.current = null;
    if (!rec) {
      return;
    }
    setIsRecording(false);
    try {
      await rec.stopAndUnloadAsync();
    } catch (e) {
      console.error("[sos] stop recording", e);
    }
    const uri = rec.getURI();
    if (!uri) {
      Alert.alert("Запись", "Не получили файл записи. Попробуй ещё раз.");
      await setPlaybackForRecording(false);
      return;
    }
    setIsTranscribing(true);
    try {
      const text = await transcribeAudio(uri, {
        fileName: "sos.m4a",
        mimeType: "audio/m4a",
        language: "ru",
      });
      setChaosText((prev) => appendTranscription(prev, text));
    } catch (e) {
      console.error("[sos] transcribe", e);
      Alert.alert(
        "Распознавание",
        "Не удалось превратить речь в текст. Проверь сеть и ключ OpenAI в .env.",
      );
    } finally {
      setIsTranscribing(false);
      await setPlaybackForRecording(false);
    }
  }, [setPlaybackForRecording]);

  const onMicPress = useCallback(() => {
    if (isTranscribing || isClaudeLoading) {
      return;
    }
    if (isRecording) {
      void stopRecordingAndTranscribe();
    } else {
      void startRecording();
    }
  }, [
    isClaudeLoading,
    isRecording,
    isTranscribing,
    startRecording,
    stopRecordingAndTranscribe,
  ]);

  const onRequestClaudeStep = useCallback(async () => {
    const userMessage = chaosText.trim();
    if (!userMessage) {
      Alert.alert("Пусто", "Напиши или скажи, что происходит.");
      return;
    }
    setIsClaudeLoading(true);
    try {
      const text = await callClaude(
        SOS_PROTOCOL_SYSTEM_PROMPT,
        userMessage,
      );
      const step = text.trim() || "…";
      void insertSosSessionRow({
        rawInput: userMessage,
        claudeResponse: step,
      });
      router.push({
        pathname: "/sos-result",
        params: { step },
      });
    } catch (e) {
      console.error("[sos] claude", e);
      Alert.alert(
        "Claude",
        "Не удалось получить шаг. Проверь сеть и ANTHROPIC API ключ в .env.",
      );
    } finally {
      setIsClaudeLoading(false);
    }
  }, [chaosText, router]);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "left", "right"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={0}
      >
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
            Я застрял
          </Text>
          <Text className="mt-2 text-base leading-6 text-neutral-600">
            Опиши хаос текстом или запиши голос — Claude даст одно микродействие.
          </Text>
          <Text className="mt-6 text-sm font-medium text-neutral-700">
            Что происходит
          </Text>
          <TextInput
            accessibilityLabel="Что происходит, текстом"
            className="mt-2 min-h-[140px] rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-base leading-6 text-neutral-900"
            multiline
            onChangeText={setChaosText}
            placeholder="Напиши всё, что крутится в голове…"
            placeholderTextColor="#a3a3a3"
            textAlignVertical="top"
            value={chaosText}
          />
          <View className="mt-4 flex-row items-center gap-3">
            <Pressable
              accessibilityLabel={isRecording ? MIC_LABEL_STOP : MIC_LABEL_RECORD}
              accessibilityRole="button"
              className={`h-14 w-14 items-center justify-center rounded-full active:opacity-80 ${
                isRecording ? "bg-red-200" : "bg-neutral-200"
              }`}
              disabled={isTranscribing || isClaudeLoading}
              onPress={onMicPress}
            >
              <Text className="text-2xl" accessibilityElementsHidden>
                {isRecording ? "⏹" : "🎤"}
              </Text>
            </Pressable>
            {isTranscribing ? (
              <Text className="shrink text-sm text-neutral-500">
                Распознаём…
              </Text>
            ) : isRecording ? (
              <Text className="shrink text-sm text-neutral-600">
                Нажми снова, чтобы остановить и распознать
              </Text>
            ) : null}
          </View>
          <Pressable
            accessibilityLabel="Получить шаг от Claude"
            accessibilityRole="button"
            className="mt-6 items-center justify-center rounded-xl bg-neutral-900 py-4 active:opacity-90 disabled:opacity-40"
            disabled={!canRequestStep}
            onPress={() => {
              void onRequestClaudeStep();
            }}
          >
            {isClaudeLoading ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text className="text-center text-base font-semibold text-white">
                Получить шаг
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
