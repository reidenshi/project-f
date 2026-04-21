import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TodayScreen() {
  const router = useRouter();

  return (
    <SafeAreaView
      className="flex-1 bg-white"
      edges={["top", "left", "right"]}
    >
      <View className="flex-1 justify-center px-6">
        <Text className="mb-10 text-center text-2xl font-semibold text-neutral-900">
          Сегодня
        </Text>
        <Pressable
          accessibilityLabel="Я застрял"
          accessibilityRole="button"
          className="w-full max-w-sm self-center rounded-2xl bg-red-600 px-6 py-5 active:opacity-90"
          onPress={() => {
            router.push("/sos");
          }}
        >
          <Text className="text-center text-xl font-semibold text-white">
            Я застрял
          </Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Голосовой дамп"
          accessibilityRole="button"
          className="mt-4 w-full max-w-sm self-center rounded-2xl border border-neutral-300 bg-white px-6 py-4 active:opacity-90"
          onPress={() => {
            router.push("/brain-dump");
          }}
        >
          <Text className="text-center text-base font-semibold text-neutral-800">
            Голосовой дамп
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
