import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EveningScreen() {
  return (
    <SafeAreaView
      className="flex-1 bg-white"
      edges={["top", "left", "right"]}
    >
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-center text-base text-neutral-500">
          Вечерний разбор — позже
        </Text>
      </View>
    </SafeAreaView>
  );
}
