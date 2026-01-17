// Detox config for Expo managed app
// Note: Running requires an Expo Dev Client build (EAS) for each platform.
// Update binaryPath to point to your built app artifacts.
module.exports = {
  testRunner: 'jest',
  runnerConfig: 'e2e/jest.config.js',
  specs: 'e2e',
  apps: {
    'ios.debug': {
      type: 'ios.app',
      // Replace with path to your dev client .app
      binaryPath: 'bin/ExpoDevClient.app',
      build: 'echo "Use EAS to build a dev client: npx eas build -p ios --profile development"'
    },
    'android.debug': {
      type: 'android.apk',
      // Replace with path to your dev client .apk
      binaryPath: 'bin/ExpoDevClient.apk',
      build: 'echo "Use EAS to build a dev client: npx eas build -p android --profile development"'
    }
  },
  devices: {
    simulator: {
      type: 'ios.simulator',
      device: { type: 'iPhone 14' }
    },
    emulator: {
      type: 'android.emulator',
      device: { avdName: 'Pixel_6_API_33' }
    }
  },
  configurations: {
    'ios.sim.debug': {
      device: 'simulator',
      app: 'ios.debug'
    },
    'android.emu.debug': {
      device: 'emulator',
      app: 'android.debug'
    }
  }
};

