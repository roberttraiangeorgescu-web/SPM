# Google Play release · SPM 0.2.0

The package is `ro.spm.app`, version code 2, for Android 10 and later. It targets Android API 36. The downloadable candidate is `dist/spm-release-unsigned.aab`. The app uses the device WebView and contains the website assets. Android backup is disabled. User-selected summaries go to the Android share chooser. The optional GitHub support link opens in the user's browser.

## Reproduce the release

From the repository root, prepare the SDK, build the bundle and package the store materials.

```sh
./scripts/prepare-android-sdk.sh /workspace/scratch/spm-android-sdk
ANDROID_HOME=/workspace/scratch/spm-android-sdk \
  SPM_TOOL_CACHE=/workspace/scratch/spm-release-tools \
  ./android/build.sh --bundle
python3 scripts/package_play_listing.py
```

The build verifies Google's bundletool 1.18.3 digest and validates the bundle. The store ZIP contains English and Romanian titles, short and full descriptions, release notes, a 512 × 512 icon, two localised feature graphics and phone screenshots. Store assets are separate from the app download.

## Owner-controlled signing and submission

1. Select the intended SPM application in the owner's Play Console, or create it if this is its first submission. Confirm that the package is available to this publisher and that version code 2 is unused.
2. Use the upload key associated with that application in Play App Signing. Keep it in the publisher's secure signing environment. With a JDK, the following command prompts for the keystore credentials and writes a signed copy.

   ```sh
   jarsigner -keystore /path/to/owner-upload-keystore \
     -signedjar dist/spm-upload.aab dist/spm-release-unsigned.aab OWNER_UPLOAD_ALIAS
   jarsigner -verify -verbose -certs dist/spm-upload.aab
   keytool -printcert -jarfile dist/spm-upload.aab
   ```

   Match the resulting certificate fingerprint with the upload certificate in Play Console. Google uses the app signing key for the APKs it delivers. The separately downloadable pilot APK uses a local test certificate. Android cannot install a differently signed Play version over it. A pilot tester who uninstalls loses that installation's local journal.
3. Upload the signed AAB to the intended testing track. Enter the publisher's monitored support email, provide the store materials, and confirm the account, countries and release settings. Use the public policy at [SPM privacy](https://roberttraiangeorgescu-web.github.io/SPM/privacy.html).
4. Complete the Console's questions using the final build and the publisher's actual practices. Select an audience and complete content rating and any testing steps shown for that account. A Play release is confirmed by its published track status and an install through Play.

## App facts for the publisher

| Console subject | Behaviour in this build |
| --- | --- |
| App access | All features open without an account or credentials. |
| Advertising and purchases | No ads, advertising ID, in-app billing or payment processing. |
| Health features | General fitness, exercise logging, meal ideas and optional self-reported sleep and energy. The app does not connect to Health Connect, sensors or medical devices. |
| Data Safety | Journal entries, preferences and saved recipes live in local WebView storage. SPM sends none to a developer backend. Users can choose a destination for an aggregate summary. Review user-initiated sharing against the current Console definitions. |
| Deletion | **My data → Delete SPM data** clears the installation's SPM records after confirmation. The equivalent Romanian path is **Datele mele → Șterge datele SPM**. |
| Support | The public policy provides the project's GitHub contact route. The Play listing also needs the publisher's public support email. |

The pilot plan covers retention, referrals and pricing experiments. Store preparation does not establish a sale, an active subscription or a review outcome.
