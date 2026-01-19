import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { UserProvider } from './src/context/UserContext';
import MainScreen from './src/screens/MainScreen';
import DatingScreen from './src/screens/DatingScreen';
import ConflictScreen from './src/screens/ConflictScreen';
import SubscriptionScreen from './src/screens/SubscriptionScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <UserProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="Main" component={MainScreen} />
          <Stack.Screen name="Dating" component={DatingScreen} />
          <Stack.Screen name="Conflict" component={ConflictScreen} />
          <Stack.Screen 
            name="Subscription" 
            component={SubscriptionScreen}
            options={{
              headerShown: true,
              title: 'Upgrade',
              headerBackTitle: 'Back',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </UserProvider>
  );
}
