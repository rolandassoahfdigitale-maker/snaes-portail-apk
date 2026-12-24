const fs = require('fs');
const path = require('path');

const androidRoot = path.join(__dirname, '..', 'android');
const mainDir = path.join(androidRoot, 'app', 'src', 'main');
const manifestPath = path.join(mainDir, 'AndroidManifest.xml');
const resDir = path.join(mainDir, 'res');
const srcAssets = path.join(__dirname, '..', 'assets', 'android_res');

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

// 1. Copy official SNAES launcher icons & splash screen
copyRecursive(srcAssets, resDir);
console.log('[SNAES APK] Official icons & splash screen copied to android/app/src/main/res');

// 2. Patch AndroidManifest.xml with Camera, Internet, Network State
let manifest = fs.readFileSync(manifestPath, 'utf8');
const perms = [
  '<uses-permission android:name="android.permission.INTERNET" />',
  '<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />',
  '<uses-permission android:name="android.permission.CAMERA" />',
  '<uses-feature android:name="android.hardware.camera" android:required="false" />',
  '<uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />'
];
for (const p of perms) {
  if (!manifest.includes(p)) {
    manifest = manifest.replace('<application', `    ${p}\n    <application`);
  }
}
fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('[SNAES APK] AndroidManifest.xml patched (CAMERA + INTERNET)');

// 3. Patch MainActivity.java so WebView grants getUserMedia camera access for QR Scanner & 4x4 Photo/CNI capture
const mainActivityPath = path.join(mainDir, 'java', 'cm', 'snaes', 'portail', 'MainActivity.java');
if (fs.existsSync(mainActivityPath)) {
  const customMainActivity = `package cm.snaes.portail;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final int REQ_CAMERA = 1001;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.CAMERA}, REQ_CAMERA);
        }
    }

    @Override
    public void onStart() {
        super.onStart();
        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().setWebChromeClient(new WebChromeClient() {
                @Override
                public void onPermissionRequest(final PermissionRequest request) {
                    runOnUiThread(() -> request.grant(request.getResources()));
                }
            });
        }
    }
}
`;
  fs.writeFileSync(mainActivityPath, customMainActivity, 'utf8');
  console.log('[SNAES APK] MainActivity.java patched with native Camera/QR WebView support');
}

// 4. Set ic_launcher_background color to SNAES Navy (#0b1d45)
const valuesDir = path.join(resDir, 'values');
fs.mkdirSync(valuesDir, { recursive: true });
const bgXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0B1D45</color>
</resources>
`;
fs.writeFileSync(path.join(valuesDir, 'ic_launcher_background.xml'), bgXml, 'utf8');
console.log('[SNAES APK] Configuration complete.');
