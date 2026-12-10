const { withAppDelegate, withInfoPlist } = require("expo/config-plugins");

const factoryImport = "import ReactAppDependencyProvider\n";
const delegateDeclaration = "class ReactNativeDelegate: ExpoReactNativeFactoryDelegate {";
const legacyWindowStartup = `#if os(iOS) || os(tvOS)
    window = UIWindow(frame: UIScreen.main.bounds)
    factory.startReactNative(
      withModuleName: "main",
      in: window,
      launchOptions: launchOptions)
#endif

`;

const sceneDelegate = `class ReceiptSceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene,
          let appDelegate = UIApplication.shared.delegate as? AppDelegate,
          let factory = appDelegate.reactNativeFactory else { return }

    let window = UIWindow(windowScene: windowScene)
    self.window = window
    appDelegate.window = window
    var launchOptions: [UIApplication.LaunchOptionsKey: Any] = [:]
    if let context = connectionOptions.urlContexts.first {
      launchOptions[.url] = context.url
      launchOptions[.sourceApplication] = context.options.sourceApplication
      launchOptions[.annotation] = context.options.annotation
      // Expo Router reads the initial URL from Expo Linking's delegate before navigation starts.
      forwardURL(context, to: appDelegate)
    }
    if let activity = connectionOptions.userActivities.first(where: { $0.activityType == NSUserActivityTypeBrowsingWeb }) {
      launchOptions[.userActivityDictionary] = [
        UIApplication.LaunchOptionsKey.userActivityType.rawValue: activity.activityType,
        "UIApplicationLaunchOptionsUserActivityKey": activity
      ]
    }
    factory.startReactNative(withModuleName: "main", in: window, launchOptions: launchOptions)
  }

  func scene(_ scene: UIScene, openURLContexts contexts: Set<UIOpenURLContext>) {
    let application = UIApplication.shared
    guard let appDelegate = application.delegate as? AppDelegate else { return }
    for context in contexts {
      forwardURL(context, to: appDelegate)
    }
  }

  private func forwardURL(_ context: UIOpenURLContext, to appDelegate: AppDelegate) {
    var options: [UIApplication.OpenURLOptionsKey: Any] = [.openInPlace: context.options.openInPlace]
    options[.sourceApplication] = context.options.sourceApplication
    options[.annotation] = context.options.annotation
    _ = appDelegate.application(UIApplication.shared, open: context.url, options: options)
  }

  func scene(_ scene: UIScene, continue activity: NSUserActivity) {
    let application = UIApplication.shared
    guard let appDelegate = application.delegate as? AppDelegate else { return }
    _ = appDelegate.application(application, continue: activity, restorationHandler: { _ in })
  }
}

`;

const manifest = {
  UIApplicationSupportsMultipleScenes: false,
  UISceneConfigurations: {
    UIWindowSceneSessionRoleApplication: [
      {
        UISceneConfigurationName: "Default Configuration",
        UISceneDelegateClassName: "$(PRODUCT_MODULE_NAME).ReceiptSceneDelegate",
      },
    ],
  },
};

module.exports = function withIosSceneLifecycle(config) {
  config = withAppDelegate(config, (mod) => {
    const { contents, language } = mod.modResults;
    if (contents.includes(sceneDelegate) && !contents.includes(legacyWindowStartup)) return mod;

    // Match the SDK 56 template so an Expo upgrade cannot silently apply a partial migration.
    if (
      language !== "swift" ||
      !contents.includes(factoryImport) ||
      !contents.includes(legacyWindowStartup) ||
      !contents.includes(delegateDeclaration)
    ) {
      throw new Error("The iOS AppDelegate template changed. Review the scene lifecycle plugin.");
    }

    mod.modResults.contents = contents
      .replace(factoryImport, `${factoryImport}import UIKit\n`)
      .replace(legacyWindowStartup, "")
      .replace(delegateDeclaration, `${sceneDelegate}${delegateDeclaration}`);
    return mod;
  });

  return withInfoPlist(config, (mod) => {
    const existing = mod.modResults.UIApplicationSceneManifest;
    const existingScenes = existing?.UISceneConfigurations?.UIWindowSceneSessionRoleApplication;
    if (existing) {
      const usesReceiptScene =
        existing.UIApplicationSupportsMultipleScenes === false &&
        existingScenes?.length === 1 &&
        existingScenes[0].UISceneDelegateClassName ===
          manifest.UISceneConfigurations.UIWindowSceneSessionRoleApplication[0].UISceneDelegateClassName;
      if (!usesReceiptScene) throw new Error("The iOS project already has a different scene lifecycle.");
      return mod;
    }

    mod.modResults.UIApplicationSceneManifest = manifest;
    return mod;
  });
};
