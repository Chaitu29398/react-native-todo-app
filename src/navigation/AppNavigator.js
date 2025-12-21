import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MainScreen from '../screens/MainScreen';
import AddTodoScreen from '../screens/AddTodoScreen';

// Using native stack for better performance and smooth transitions
const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    // Header is disabled because UI header is handled inside screens
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Main todo listing screen */}
      <Stack.Screen name="Main" component={MainScreen} />
      {/* Screen used to add a new todo */}
      <Stack.Screen name="AddTodo" component={AddTodoScreen} />
    </Stack.Navigator>
  );
}
