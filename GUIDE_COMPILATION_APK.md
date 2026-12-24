# SNAES Portail National v22 — Kit de Compilation APK Android (Capacitor)

Ce kit clé en main transforme votre application **SNAES Portail National v22** en une véritable application Android native (**`SNAES-Portail-National-v22.apk`**) avec :
- **Interface 100 % embarquée** (ouverture instantanée même sur réseau lent).
- **Synchronisation temps réel** avec votre Google Sheet via votre relais Cloudflare.
- **Caméra & Scanner QR natifs** activés (`CAMERA` + autorisation WebView automatique dans `MainActivity.java`).
- **Téléchargement & partage natif Android** des Fiches PDF 300 DPI, Récépissés et Cartes PNG (via `@capacitor/filesystem` + `@capacitor/share`).
- **Icônes officielles SNAES** (5 résolutions `mipmap`) et **écran de démarrage (Splash Screen)** bleu/or SNAES.

---

## Méthode 1 : Compilation gratuite dans le cloud (GitHub Actions — Zéro installation sur PC)

1. Créez un compte gratuit sur [github.com](https://github.com) (si ce n'est pas déjà fait) et cliquez sur **New repository** (ex. `snaes-portail-apk`, public ou privé).
2. Décompressez ce fichier ZIP sur votre ordinateur, puis téléversez **tout le contenu** (y compris le dossier caché `.github/workflows/build-apk.yml`) dans votre dépôt GitHub (via *Upload files* ou `git push`).
3. Ouvrez l'onglet **Actions** de votre dépôt → cliquez sur **Build SNAES Portail National APK** → **Run workflow**.
4. Patientez **3 à 5 minutes**. Une fois le voyant vert affiché, cliquez sur le run terminé puis téléchargez l'artifact **`SNAES-Portail-National-v22-APK`** (il contient `SNAES-Portail-National-v22.apk`).
5. Transférez `SNAES-Portail-National-v22.apk` sur votre téléphone Android (ou partagez-le directement sur WhatsApp) et installez-le (autorisez *Sources inconnues* si demandé).

---

## Méthode 2 : Compilation locale sur PC (si Node.js 20 + Java 21 + Android Studio sont installés)

```bash
npm install
npm run prepare-android
cd android
./gradlew assembleDebug
```
L'APK final se trouve dans `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Mise à jour future de l'application
Si vous modifiez plus tard `snaes_cartes_v21_portail_securise.html`, il suffit de remplacer `www/index.html` dans votre dépôt GitHub : la compilation de la nouvelle version de l'APK se relancera automatiquement.
