import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator } from './src/navigation';

const App = () => {
  return (
    <>
      <RootNavigator />
      <StatusBar style="auto" />
    </>
  );
};

export default App;
