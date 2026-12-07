const { withAndroidManifest } = require('expo/config-plugins');

// No split screen or freeform window, so a browser cannot sit beside a test.
module.exports = (config) =>
  withAndroidManifest(config, (cfg) => {
    cfg.modResults.manifest.application[0].$['android:resizeableActivity'] = 'false';
    return cfg;
  });
