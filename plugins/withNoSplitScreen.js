const { withAndroidManifest } = require('expo/config-plugins');

// No split screen or freeform window, so a browser cannot sit beside a test.
module.exports = (config) =>
  withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application[0];
    app.$['android:resizeableActivity'] = 'false';
    // Android 16 ignores the line above on tablets and foldables without this opt-out.
    // shortcut: the opt-out ends at targetSdk 37; tests then need an in-app multi-window check.
    app.property = [
      { $: { 'android:name': 'android.window.PROPERTY_COMPAT_ALLOW_RESTRICTED_RESIZABILITY', 'android:value': 'true' } },
    ];
    return cfg;
  });
