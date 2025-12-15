# Running App on Physical Android Device (IdeaShare Screen)

## Prerequisites
- Android device (IdeaShare screen) connected via USB
- USB debugging enabled on the device
- ADB installed (already confirmed ✓)

## Step-by-Step Instructions

### 1. Enable USB Debugging on IdeaShare Screen

On your IdeaShare Android device:
1. Go to **Settings** → **About Phone** (or **About Device**)
2. Tap **Build Number** 7 times to enable Developer Options
3. Go back to **Settings** → **Developer Options**
4. Enable **USB Debugging**
5. When prompted, allow USB debugging from this computer

### 2. Connect Device via USB

- Connect the IdeaShare screen to your Mac using a USB cable
- On the device, when prompted, tap **Allow** to authorize USB debugging

### 3. Verify Device Detection

Run this command to check if your device is detected:

```bash
adb devices
```

You should see output like:
```
List of devices attached
XXXXXXXX    device
```

If you see "unauthorized", tap "Allow" on the device screen.

### 4. Run the App

From the project root directory, run:

```bash
npm run android
```

Or if using Expo directly:

```bash
npx expo run:android
```

The app will build and install on your IdeaShare screen automatically.

## Troubleshooting

### Device Not Detected
- Try a different USB cable
- Check USB connection mode (should be File Transfer/MTP)
- Restart ADB: `adb kill-server && adb start-server`
- Check USB drivers (usually not needed on Mac)

### Build Errors
- Make sure you're in the project root directory
- Ensure all dependencies are installed: `npm install`
- Clean build: `cd android && ./gradlew clean && cd ..`

### App Crashes on Launch
- Check device logs: `adb logcat | grep ReactNative`
- Ensure device meets minimum Android version (check build.gradle minSdkVersion)

## Quick Commands Reference

```bash
# Check connected devices
adb devices

# View device logs
adb logcat

# Install APK directly (if you have one)
adb install path/to/app.apk

# Uninstall app
adb uninstall com.soufianeabou.wayfinding

# Restart ADB server
adb kill-server && adb start-server
```

