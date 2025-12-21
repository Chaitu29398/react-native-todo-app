import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';
import { store } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import { useEffect } from 'react';
import RNBootSplash from 'react-native-bootsplash';

export default function App() {

  useEffect(() => {
    RNBootSplash.hide({ fade: true });
  }, []);

  return (
    <Provider store={store}>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </Provider>
  );
}
