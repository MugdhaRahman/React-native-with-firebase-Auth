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
              headerRight: () => (
                <TouchableOpacity
                  style={{
                    flexDirection: 'row', // horizontal layout
                    alignItems: 'center',
                    marginRight: 15,
                  }}
                  onPress={() => signOut(auth)}>
                  <Text style={{ color: '#2563EB', fontWeight: '600', marginRight: 6 }}>
                    Logout
                  </Text>
                  <Ionicons name="log-out-outline" size={20} color="#2563EB" />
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
