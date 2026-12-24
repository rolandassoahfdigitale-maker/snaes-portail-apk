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

// 1. Nettoyer les icônes Capacitor par défaut et copier le logo officiel SNAES
const conflictingPaths = [
  path.join(resDir, 'mipmap-anydpi-v26'),
  path.join(resDir, 'drawable', 'ic_launcher_foreground.xml'),
  path.join(resDir, 'drawable-v24', 'ic_launcher_foreground.xml'),
  path.join(resDir, 'drawable', 'ic_launcher_background.xml'),
  path.join(resDir, 'drawable-v24', 'ic_launcher_background.xml'),
];
for (const p of conflictingPaths) {
  if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true });
}
copyRecursive(srcAssets, resDir);

const anydpiDir = path.join(resDir, 'mipmap-anydpi-v26');
fs.mkdirSync(anydpiDir, { recursive: true });
const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), adaptiveXml, 'utf8');
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), adaptiveXml, 'utf8');

const valuesDir = path.join(resDir, 'values');
fs.mkdirSync(valuesDir, { recursive: true });
fs.writeFileSync(
  path.join(valuesDir, 'ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0B1D45</color>\n</resources>\n`,
  'utf8'
);

// 2. Permissions AndroidManifest.xml (Internet, Caméra, Galerie/Photos + réseau Release)
let manifest = fs.readFileSync(manifestPath, 'utf8');
const perms = [
  '<uses-permission android:name="android.permission.INTERNET" />',
  '<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />',
  '<uses-permission android:name="android.permission.CAMERA" />',
  '<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />',
  '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />',
  '<uses-feature android:name="android.hardware.camera" android:required="false" />',
  '<uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />'
];
for (const p of perms) {
  if (!manifest.includes(p)) manifest = manifest.replace('<application', `    ${p}\n    <application`);
}
if (!manifest.includes('android:usesCleartextTraffic')) {
  manifest = manifest.replace('<application', '<application\n        android:usesCleartextTraffic="true"');
}
fs.writeFileSync(manifestPath, manifest, 'utf8');

// 3. MainActivity.java PROPRE : conserve BridgeWebChromeClient natif (Caméra + Importer + QR)
const mainActivityPath = path.join(mainDir, 'java', 'cm', 'snaes', 'portail', 'MainActivity.java');
if (fs.existsSync(mainActivityPath)) {
  fs.writeFileSync(mainActivityPath, `package cm.snaes.portail;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.CAMERA}, 1001);
        }
    }
}
`, 'utf8');
}
console.log('[SNAES APK] Configuration complete (Camera/Import + Online Release enabled).');
