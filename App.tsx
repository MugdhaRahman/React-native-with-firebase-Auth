import './global.css';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './firebaseConfig';
import TodoApp from './components/TodoApp';
import { Text } from 'react-native';
import LoginScreen from './components/LoginScreen';
import { Ionicons } from '@expo/vector-icons';
import registerForPushNotificationsAsync from 'utils/RegisterForPushNotificationsAsync';
import * as Notifications from 'expo-notifications';

// Optional: type your routes
export type RootStackParamList = {
  Login: undefined;
  TodoApp: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setInitializing(false);
    });
    return unsub;
  }, []); // no need for `initializing` here

  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: false,
      shouldShowList: false,
    }),
  });

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          <Stack.Screen
            name="TodoApp"
            component={TodoApp}
            options={{
              headerTitle: 'To Do List',
              headerStyle: {
                backgroundColor: '#3b82f6', // e.g., '#2563EB' for blue
              },
              headerTintColor: '#FFFFFF',
              headerRight: () => (
                <TouchableOpacity
                className='flex flex-row me-4 px-2 py-1 border border-white rounded-md shadow items-center'
                  onPress={() => signOut(auth)}>
                
                  <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              ),
            }}
            listeners={
              {
                // Example: add a logout gesture or menu later
              }
            }
          />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}
