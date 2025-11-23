# Illustrations Folder

This folder is for storing SVG illustration files for the way-finding app.

## Using SVG Files in React Native

To use SVG files in your React Native/Expo app, you'll need to install `react-native-svg` and `react-native-svg-transformer`.

### Installation

```bash
npm install react-native-svg
npm install --save-dev react-native-svg-transformer
```

### Configuration

Add to your `metro.config.js` (create if it doesn't exist):

```javascript
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer'),
};
config.resolver = {
  ...config.resolver,
  assetExts: config.resolver.assetExts.filter(ext => ext !== 'svg'),
  sourceExts: [...config.resolver.sourceExts, 'svg'],
};

module.exports = config;
```

### Usage

```javascript
import YourIllustration from '../assets/illustrations/your-illustration.svg';

// Then use it as a component
<YourIllustration width={200} height={200} />
```

## Alternative: Convert SVG to React Native Components

You can also use tools like:
- [SVGR](https://react-svgr.com/) - Convert SVG to React components
- [react-native-svg](https://github.com/react-native-svg/react-native-svg) - Render SVG directly

## File Naming Convention

- Use kebab-case: `campus-navigation.svg`
- Be descriptive: `student-with-map.svg`, `campus-buildings.svg`
- Keep file names short but clear


