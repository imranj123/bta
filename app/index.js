import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { registerRootComponent } from 'expo';
import { loadTheme } from './src/theme';

// Load the saved light/dark choice before any screen (and its stylesheet) is created.
function Root() {
  const [App, setApp] = useState(null);
  useEffect(() => { loadTheme().finally(() => setApp(() => require('./App').default)); }, []);
  return App ? <App /> : <View style={{ flex: 1, backgroundColor: '#FCE2B4' }} />;
}
registerRootComponent(Root);
