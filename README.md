<p align="center"><img src="app/assets/logo.webp" alt="MewaStock" width="280"></p>

# MewaStock for iPhone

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
