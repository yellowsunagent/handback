const fs = require('node:fs');
const path = require('node:path');
const { CodeGenerator, withAppDelegate, withInfoPlist } = require('expo/config-plugins');

const legacyWindow = `#if os(iOS) || os(tvOS)
    window = UIWindow(frame: UIScreen.main.bounds)
    factory.startReactNative(
      withModuleName: "main",
      in: window,
      launchOptions: launchOptions)
#endif`;
const saveLaunchOptions = '    HandBackSceneDelegate.launchOptions = launchOptions';

module.exports = function withWindowScene(config) {
  config = withInfoPlist(config, (next) => {
    next.modResults.UIApplicationSceneManifest = {
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        UIWindowSceneSessionRoleApplication: [{
          UISceneConfigurationName: 'HandBack',
          UISceneDelegateClassName: 'HandBackSceneDelegate',
        }],
      },
    };
    return next;
  });

  return withAppDelegate(config, (next) => {
    const delegate = next.modResults;
    if (delegate.language !== 'swift' ||
        (!delegate.contents.includes(legacyWindow) && !delegate.contents.includes(saveLaunchOptions))) {
      throw new Error('Review the Expo AppDelegate template before enabling the HandBack window scene.');
    }
    delegate.contents = CodeGenerator.mergeContents({
      src: delegate.contents.replace(legacyWindow, saveLaunchOptions),
      newSrc: fs.readFileSync(path.join(__dirname, 'HandBackSceneDelegate.swift'), 'utf8').trimEnd(),
      tag: 'handback-window-scene',
      anchor: /^class ReactNativeDelegate:/m,
      offset: 0,
      comment: '//',
    }).contents;
    return next;
  });
};
