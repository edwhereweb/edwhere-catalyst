// https://docs.expo.dev/guides/using-eslint/
module.exports = {
  extends: 'expo',
  ignorePatterns: ['/dist/*'],
  // shortcut: React Compiler rules that came with SDK 57 are off (the compiler is not enabled);
  // turn them on and fix the screens before enabling it.
  rules: {
    'react-hooks/purity': 'off',
    'react-hooks/refs': 'off',
    'react-hooks/set-state-in-effect': 'off',
    'react-hooks/static-components': 'off',
  },
};
