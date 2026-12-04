import rootConfig from '../../eslint.config.mjs';

export default [
  ...rootConfig,
  {
    ignores: [
      'lib/**',
      'node_modules/**',
      'android/**',
      'ios/**',
      'babel.config.js',
      'jest.resolver.js',
      'eslint.config.mjs',
      '*.config.js',
    ],
  },
  {
    files: ['src/**/*.{ts,tsx}', '*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': 'off',
      'react-native/no-color-literals': 'off',
      'react-native/no-inline-styles': 'off',
    },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
        node: true,
      },
    },
  },
];
