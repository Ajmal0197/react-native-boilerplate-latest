module.exports = (api) => {
  // Jest runs React Native's own source, whose newer Flow syntax only React Native's preset reads
  const isTest = api.env('test');
  if (isTest) {
    return {
      presets: ['module:@react-native/babel-preset'],
    };
  }

  const bobPresetFactory = require('react-native-builder-bob/babel-preset');
  const presetConfig = bobPresetFactory(api, {}, __dirname);
  const presets = presetConfig.presets.map((entry) => {
    if (Array.isArray(entry) && typeof entry[1] === 'object' && entry[1]?.targets?.defaults) {
      return [
        entry[0],
        {
          ...entry[1],
          targets: {
            browsers: entry[1].targets.defaults,
            node: '18',
          },
        },
      ];
    }
    return entry;
  });

  return {
    ...presetConfig,
    presets,
  };
};
