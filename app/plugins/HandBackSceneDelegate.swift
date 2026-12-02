// Included in the SDK 54 AppDelegate by withWindowScene during prebuild.
@objc(HandBackSceneDelegate)
final class HandBackSceneDelegate: UIResponder, UIWindowSceneDelegate {
  static var launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  var window: UIWindow?

  private var appDelegate: AppDelegate? { UIApplication.shared.delegate as? AppDelegate }

  func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
    guard let windowScene = scene as? UIWindowScene, let appDelegate,
          let factory = appDelegate.reactNativeFactory else { return }

    if let existingWindow = appDelegate.window {
      window = existingWindow
      existingWindow.windowScene = windowScene
      existingWindow.makeKeyAndVisible()
      self.scene(scene, openURLContexts: options.urlContexts)
      for activity in options.userActivities { self.scene(scene, continue: activity) }
      return
    }

    let sceneWindow = UIWindow(windowScene: windowScene)
    window = sceneWindow
    appDelegate.window = sceneWindow
    var initial = Self.launchOptions ?? [:]
    Self.launchOptions = nil
    if let context = options.urlContexts.first {
      initial[.url] = context.url
      initial[.sourceApplication] = context.options.sourceApplication
    }
    if let activity = options.userActivities.first(where: { $0.activityType == NSUserActivityTypeBrowsingWeb }) {
      // React Native's Linking.getInitialURL reads the legacy activity dictionary.
      initial[.userActivityDictionary] = [
        UIApplication.LaunchOptionsKey.userActivityType.rawValue: activity.activityType,
        "UIApplicationLaunchOptionsUserActivityKey": activity,
      ] as [String: Any]
    }
    factory.startReactNative(withModuleName: "main", in: sceneWindow, launchOptions: initial)
  }

  func scene(_ scene: UIScene, openURLContexts contexts: Set<UIOpenURLContext>) {
    for context in contexts {
      var options: [UIApplication.OpenURLOptionsKey: Any] = [.openInPlace: context.options.openInPlace]
      options[.sourceApplication] = context.options.sourceApplication
      options[.annotation] = context.options.annotation
      _ = appDelegate?.application(.shared, open: context.url, options: options)
    }
  }

  func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
    _ = appDelegate?.application(.shared, continue: userActivity, restorationHandler: { _ in })
  }

  func sceneDidBecomeActive(_ scene: UIScene) { appDelegate?.applicationDidBecomeActive(.shared) }
  func sceneWillResignActive(_ scene: UIScene) { appDelegate?.applicationWillResignActive(.shared) }
  func sceneWillEnterForeground(_ scene: UIScene) { appDelegate?.applicationWillEnterForeground(.shared) }
  func sceneDidEnterBackground(_ scene: UIScene) { appDelegate?.applicationDidEnterBackground(.shared) }
}
