import nextVitals from 'eslint-config-next/core-web-vitals';

const config = [
  { ignores: ['.next/**', 'next-env.d.ts'] },
  ...nextVitals,
  {
    rules: {
      // Avatars and chat images come from addresses the app does not know in advance.
      '@next/next/no-img-element': 'off',
      // Pages load their data in an effect, which sets the loading state first.
      'react-hooks/set-state-in-effect': 'off',
      // React Compiler is not used here.
      'react-hooks/incompatible-library': 'off',
    },
  },
];

export default config;
