import antfu from '@antfu/eslint-config';

export default antfu({
  vue: true,
  typescript: true,
  ignores: ['prototype/**', 'dist/**'],
  rules: {
    'no-console': [
      'warn',
      {
        allow: ['warn', 'error'],
      },
    ],
    'style/semi': ['error', 'always'],
  },
});
