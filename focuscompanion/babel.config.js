module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    // Reanimated plugin must be last (Expo / NativeWind)
    plugins: ["react-native-reanimated/plugin"],
  };
};
