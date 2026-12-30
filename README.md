<p align="center"><img src="app/assets/logo.webp" alt="MewaStock" width="280"></p>

# MewaStock for iPhone and the web

**[Open or install MewaStock](https://suhaib-rumi.github.io/MewaStock-iPhone/)**

On iPhone, open the link in Safari. Tap **Share → Add to Home Screen → Add** in Safari itself. If needed, tap **•••** to find Share. Keep **Open as Web App** on if shown. The green **How to add to Home Screen** panel illustrates each step. If Add to Home Screen is missing, use **Edit Actions** at the bottom of the Share menu. On Android, use **Install MewaStock** or the Chrome menu. Open the new icon while online before setting up your shop.

Choose **Sign in with Google** to start registration, or link your existing shop from the profile using the same Google email. Google requires internet access. Under your profile, choose **Set up Face ID or fingerprint** to create a passkey. Your phone chooses the verification method, which can include a PIN. Turning the option off removes the shop's link to the passkey. Manage saved passkeys separately in your device settings.

This is a local inventory project. Shop records stay in browser storage on the current device. Clearing website data or deleting the app may erase records. Google and passkeys do not back up inventory. The web app checks credentials locally and does not encrypt the database. Use sample records for demonstrations and keep independent copies of important information.

The main branch contains the source. The gh-pages branch publishes only the contents of app/. Never publish signing keys or client secrets. Run `node tests/web.cjs` with Playwright Core and Chrome to test a virtual passkey. Add `--live` to check the hosted Google account chooser and offline launch.

An offline inventory app for dry-fruit shops. Shopkeepers can choose products by picture and record purchases and sales in English, Urdu or Pashto. The interface supports right-to-left reading.

## Try a sale

Open `app/index.html` in a current desktop browser and select **Explore demo shop**. Choose **Sell → Almonds**, tap **−** once, and check the remaining weight and sale amount. Save the sale and open **Reports → Daily** to see the result. The demo uses sample records and resets when you leave it.

## How it works

- The stock ledger tracks fractional quantities, stock adjustments and weighted average cost. Daily, weekly and monthly PDFs show purchases, revenue and profit.
- The Swift shell loads the local interface in WKWebView. LocalAuthentication and Keychain support biometric unlock. The native share sheet exports PDFs.
- Each installation stores its own shop. Google sign-in links a local profile and requires a configured iOS OAuth client. It does not transfer stock between phones.

## Build for iOS 16 or later

On GitHub, open **Actions → Build MewaStock for iPhone → Run workflow**. Download the **MewaStock-needs-signing** artifact from the completed run and extract `MewaStock.ipa`. The workflow uses Xcode on a macOS runner and checks the device binary and bundled resources.

**Installation requires signing.** For personal testing from Windows, follow the [AltStore Classic guide](https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows). Open **My Apps → +** in AltStore on the iPhone and select the IPA from Files. Free personal signing requires refreshing the app within seven days. Keep a backup of shop records before changing installations.

For Xcode development, keep `app/` beside `ios/`, open `ios/MewaStock.xcodeproj` and select your development team. For a different bundle identifier, configure your own matching Google iOS client in `ios/Google.xcconfig`. Re-signing may change the identifier and affect Google login. Password sign-in works offline.

## Check the ledger

Run `node --test tests/stock.test.cjs` with a recent Node.js version. The tests exercise stock accounting independently of the iPhone interface.

Font and icon license files are in `app/assets/`.
