import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#171717",
        tabBarInactiveTintColor: "#737373",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Сегодня",
          tabBarLabel: "Сегодня",
        }}
      />
      <Tabs.Screen
        name="focus"
        options={{
          title: "Фокус",
          tabBarLabel: "Фокус",
        }}
      />
      <Tabs.Screen
        name="evening"
        options={{
          title: "Вечер",
          tabBarLabel: "Вечер",
        }}
      />
    </Tabs>
  );
}
