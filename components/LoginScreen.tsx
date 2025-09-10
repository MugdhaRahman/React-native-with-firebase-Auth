import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Button,
} from 'react-native';
import { auth } from '../firebaseConfig';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
} from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import type { TextInput as RNTextInput } from 'react-native';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<RNTextInput>(null);

  const [showPassword, setShowPassword] = useState(false);

  const toggleShow = () => {
    setShowPassword((v) => !v);
    const pos = password.length;
    // Let React commit first, then adjust cursor:
    requestAnimationFrame(() => {
      inputRef.current?.setNativeProps?.({ selection: { start: pos, end: pos } });
    });
  };

  const canSubmit = useMemo(() => {
    const e = email.trim();
    const p = password;
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
    return validEmail && p.length >= 6 && !loading;
  }, [email, password, loading]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log('Signed in:', user.uid);
      } else {
        console.log('Signed out');
      }
    });
    return unsub;
  }, []);

  const mapFirebaseError = (code?: string) => {
    switch (code) {
      case 'auth/invalid-email':
        return 'The email address is invalid.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Invalid email or password.';
      case 'auth/email-already-in-use':
        return 'This email is already in use.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      default:
        return 'Something went wrong. Please try again.';
    }
  };

  const handleAuth = async () => {
    const e = email.trim();
    const p = password;

    if (!e || !p) {
      Alert.alert('Error', 'Email and password are required');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, e, p);
        Alert.alert('Success', 'Logged in successfully');
      } else {
        await createUserWithEmailAndPassword(auth, e, p);
        Alert.alert('Success', 'Account created successfully');
      }
    } catch (err: any) {
      const message = mapFirebaseError(err?.code) || err?.message || 'Unknown error';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-100 p-4">
      <View className="mt-14">
        <Text className="text-center text-2xl font-bold">
          {isLogin ? 'Welcome' : 'Create Account'}
        </Text>

        <Text className="mb-14 text-center text-sm font-light text-[#767E8C]">
          {isLogin ? 'Please enter your login info' : 'Create your account and feel the benefits'}
        </Text>

        <Text className="mb-3 text-base">Email</Text>

        <TextInput
          style={{ opacity: 0.5 }}
          className="mb-6 rounded-lg border border-gray-300 bg-white p-4 text-black shadow-md"
          placeholder="example@mail.com"
          placeholderTextColor={'#0000ff'}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
        />

        <Text className="mb-3 text-base">Password</Text>
        <View className="mb-4 flex-row items-center rounded-lg border border-gray-300 bg-white shadow-md">
          <TextInput
            style={{ opacity: 0.5 }}
            ref={inputRef}
            className="flex-1 p-4 text-black"
            placeholder="min 6 chars"
            placeholderTextColor={'#0000ff'}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TouchableOpacity onPress={toggleShow} className="px-3">
            <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={22} color="#767E8C" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom buttons */}
      <View className="mt-auto">
        <TouchableOpacity
          className={`mb-6 rounded-lg p-4 ${canSubmit ? 'bg-blue-500' : 'bg-blue-300'}`}
          onPress={handleAuth}
          disabled={!canSubmit}>
          {loading ? (
            <ActivityIndicator />
          ) : (
            <Text className="text-center text-lg font-semibold text-white">
              {isLogin ? 'Login' : 'Sign Up'}
            </Text>
          )}
        </TouchableOpacity>

        <Text className="mb-6 text-center text-sm text-[#767E8C]">or continue with</Text>

        {/* Social buttons */}
        <View className="mb-6 w-full flex-row items-center gap-x-4">
          {/* Left column */}
          <View className="flex-1">
            <TouchableOpacity
              className="w-full flex-row items-center justify-center rounded-lg bg-black py-4"
              onPress={() => console.log('GitHub pressed')}>
              <Ionicons name="logo-github" size={20} color="white" />
              <Text className="ml-3 text-base font-semibold text-white">GitHub</Text>
            </TouchableOpacity>
          </View>

          {/* Right column */}
          <View className="flex-1">
            <TouchableOpacity
              className="w-full flex-row items-center justify-center rounded-lg border border-gray-300 bg-[#F3F5F9] py-4"
              onPress={() => console.log('Google pressed')}>
              <Ionicons name="logo-google" size={20} color="#DB4437" />
              <Text className="ml-3 text-base font-semibold text-gray-800">Google</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity onPress={() => setIsLogin(!isLogin)} disabled={loading}>
          <Text className="mb-14 text-center text-blue-500">
            {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Login'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LoginScreen;
