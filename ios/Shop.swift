import UIKit
import WebKit
import LocalAuthentication
import Security
import GoogleSignIn

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    let shop = ShopController()
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey:Any]?) -> Bool {
        let screen = UIWindow(frame: UIScreen.main.bounds)
        screen.rootViewController = shop
        screen.makeKeyAndVisible()
        window = screen
        return true
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        shop.lock()
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        GIDSignIn.sharedInstance.handle(url)
    }
}

final class ShopController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private var web: WKWebView!
    private let root = Bundle.main.resourceURL!.appendingPathComponent("app", isDirectory: true)
    private let client = Bundle.main.object(forInfoDictionaryKey: "GIDClientID") as? String ?? ""
    private let key: [String:Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrService as String: "pk.mewastock.shop.device",
        kSecAttrAccount as String: "local-owner"
    ]

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        let configuration = WKWebViewConfiguration()
        let bridge = configuration.userContentController
        bridge.add(self, name: "shop")
        let ready = client.hasSuffix(".apps.googleusercontent.com")
        let code = """
        const sendShop = data => window.webkit.messageHandlers.shop.postMessage(data)
        window.DeviceLogin = {
          googleReady: () => \(ready ? "true" : "false"),
          authenticate: (action,id,title) => sendShop({action,id,title}),
          clearBiometric: () => sendShop({action:'clear'})
        }
        window.Mewa = { saveReport: (name,data) => sendShop({action:'save',name,data}) }
        """
        bridge.addUserScript(WKUserScript(source: code, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: .zero, configuration: configuration)
        web.navigationDelegate = self
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: safe.topAnchor),
            web.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: safe.trailingAnchor)
        ])
        web.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
    }

    func lock() {
        web?.evaluateJavaScript("window.lockShop && window.lockShop()")
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let file = action.request.url?.standardizedFileURL
        decisionHandler(file?.isFileURL == true && file?.path == root.appendingPathComponent("index.html").standardizedFileURL.path ? .allow : .cancel)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let data = message.body as? [String:String],
              let action = data["action"] else { return }
        if action == "save" { exportPDF(data); return }
        if action == "clear" { SecItemDelete(key as CFDictionary); return }
        guard let id = data["id"] else { return }
        if action == "google", client.hasSuffix(".apps.googleusercontent.com") {
            GIDSignIn.sharedInstance.configuration = GIDConfiguration(clientID: client)
            GIDSignIn.sharedInstance.signIn(withPresenting: self) { result, error in
                guard let user = result?.user, let sub = user.userID, let email = user.profile?.email else {
                    self.reply(id, [:]); return
                }
                self.reply(id, ["sub":sub, "email":email])
            }
            return
        }
        guard action == "unlock" || action == "enroll" else { reply(id, [:]); return }
        let context = LAContext()
        context.localizedFallbackTitle = ""
        context.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics,
                               localizedReason: data["title"] ?? "Unlock MewaStock") { ok, _ in
            guard ok else { self.reply(id, [:]); return }
            if let proof = self.proof(enroll: action == "enroll", context: context) {
                self.reply(id, ["token":proof.base64EncodedString()])
            } else { self.reply(id, [:]) }
        }
    }

    // Keychain invalidates the secret if the enrolled biometrics change.
    private func proof(enroll: Bool, context: LAContext) -> Data? {
        var query = key
        if enroll {
            guard let control = SecAccessControlCreateWithFlags(nil,
                kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, .biometryCurrentSet, nil) else { return nil }
            var bytes = [UInt8](repeating: 0, count: 32)
            guard SecRandomCopyBytes(kSecRandomDefault, 32, &bytes) == errSecSuccess else { return nil }
            let token = Data(bytes)
            SecItemDelete(key as CFDictionary)
            query[kSecAttrAccessControl as String] = control
            query[kSecValueData as String] = token
            return SecItemAdd(query as CFDictionary, nil) == errSecSuccess ? token : nil
        }
        query[kSecUseAuthenticationContext as String] = context
        query[kSecReturnData as String] = true
        var item: CFTypeRef?
        guard SecItemCopyMatching(query as CFDictionary, &item) == errSecSuccess else { return nil }
        return item as? Data
    }

    private func reply(_ id: String, _ value: [String:String]) {
        DispatchQueue.main.async {
            self.web.callAsyncJavaScript("window.deviceReply(id, value)", arguments: ["id":id, "value":value],
                                         in: nil, in: .page, completionHandler: nil)
        }
    }

    private func exportPDF(_ data: [String:String]) {
        guard let source = data["data"], let pdf = Data(base64Encoded: source),
              let name = data["name"], !name.contains("/"), name.hasSuffix(".pdf") else { return }
        let file = FileManager.default.temporaryDirectory.appendingPathComponent(name)
        do {
            try pdf.write(to: file, options: [.atomic, .completeFileProtection])
            let share = UIActivityViewController(activityItems: [file], applicationActivities: nil)
            share.popoverPresentationController?.sourceView = view
            share.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            share.completionWithItemsHandler = { _,_,_,_ in try? FileManager.default.removeItem(at: file) }
            present(share, animated: true)
        } catch {
            web.evaluateJavaScript("window.reportSaved(false)")
        }
    }
}
