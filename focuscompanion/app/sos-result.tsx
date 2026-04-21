import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function paramToString(
  value: string | string[] | undefined,
): string {
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return "";
}

export default function SosResultScreen() {
  const router = useRouter();
  const { step: stepParam } = useLocalSearchParams<{
    step?: string | string[];
  }>();
  const step = paramToString(stepParam).trim();

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "left", "right"]}>
      <View className="flex-row items-center border-b border-neutral-200 px-4 py-3">
        <Pressable
          accessibilityLabel="Назад"
          accessibilityRole="button"
          className="active:opacity-60"
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/(tabs)")
          }
        >
          <Text className="text-base text-neutral-700">← Назад</Text>
        </Pressable>
      </View>
      <View className="flex-1 justify-center px-5 pb-12">
        {step.length === 0 ? (
          <Text className="text-center text-base text-neutral-500">
            Нет текста шага. Вернись на SOS и нажми «Получить шаг».
          </Text>
        ) : (
          <Text
            accessibilityRole="text"
            className="text-center text-4xl font-medium leading-tight text-neutral-900"
            selectable
            style={{ lineHeight: 40 }}
          >
            {step}
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}
