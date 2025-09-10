// TodoApp.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { auth, db } from '../firebaseConfig';
import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';

type Task = {
  id: string;
  text: string;
  completed: boolean;
  createdAt?: Timestamp | null; // Firestore Timestamp (can be null right after add)
};

const TodoApp = () => {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [uid, setUid] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setUid(user?.uid ?? null);
      setUserEmail(user?.email ?? null);
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => setUid(user?.uid ?? null));
    return unsubAuth;
  }, []);

  useEffect(() => {
    setTasks([]);
    setLoading(true);

    if (!uid) {
      setLoading(false);
      return;
    }

    const tasksRef = collection(db, `users/${uid}/tasks`);
    const q = query(tasksRef, orderBy('createdAt', 'desc'));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const taskList: Task[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Task, 'id'>),
        }));
        setTasks(taskList);
        setLoading(false);
      },
      (err) => {
        console.error('Task subscription error:', err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [uid]);

  const canAdd = useMemo(() => task.trim().length > 0 && !!uid && !adding, [task, uid, adding]);

  const addTask = async () => {
    if (!canAdd || !uid) return;
    try {
      setAdding(true);
      const tasksRef = collection(db, `users/${uid}/tasks`);
      await addDoc(tasksRef, {
        text: task.trim(),
        completed: false,
        createdAt: serverTimestamp(),
      });
      setTask('');
    } catch (error) {
      console.error('Failed to add task:', error);
    } finally {
      setAdding(false);
    }
  };

  const toggleTask = async (id: string) => {
    if (!uid) return;
    try {
      const current = tasks.find((t) => t.id === id);
      if (!current) return;
      const taskRef = doc(db, `users/${uid}/tasks`, id);
      await updateDoc(taskRef, { completed: !current.completed });
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  const deleteTask = async (id: string) => {
    if (!uid) return;
    try {
      const taskRef = doc(db, `users/${uid}/tasks`, id);
      await deleteDoc(taskRef);
      // if you were editing this one, reset edit state
      if (editingId === id) {
        setEditingId(null);
        setEditingText('');
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  // --- Edit helpers ---
  const startEdit = (item: Task) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  const saveEdit = async () => {
    if (!uid || !editingId) return;
    const newText = editingText.trim();
    if (!newText) return;
    try {
      setSavingEdit(true);
      const taskRef = doc(db, `users/${uid}/tasks`, editingId);
      await updateDoc(taskRef, { text: newText });
      setEditingId(null);
      setEditingText('');
    } catch (e) {
      console.error('Failed to save edit:', e);
    } finally {
      setSavingEdit(false);
    }
  };

  // --- Render helpers ---
  const formatCreatedAt = (ts?: Timestamp | null) => {
    if (!ts) return 'Just now';
    // `toDate()` is safe on Firestore Timestamp
    const d = ts.toDate();
    // keep it simple and locale-friendly
    return d.toLocaleString(); // e.g., "9/6/2025, 3:42:10 PM"
    // For a tighter format:
    // return d.toLocaleString(undefined, { hour: "numeric", minute: "2-digit", day: "numeric", month: "short" });
  };

  if (!uid) {
    return (
      <View className="flex-1 items-center justify-center p-6">
        <Text className="text-center text-lg text-gray-700">
          Please sign in to manage your tasks.
        </Text>
      </View>
    );
  }

  return (
    <View className="mt-6 flex-1 bg-gray-100 p-4">
      <Text className=" text-center text-2xl font-bold">Create your todo list</Text>
      {userEmail && <Text className="mb-6 text-center text-sm text-gray-600">{userEmail}</Text>}

      <View className="mb-14 flex-row">
        <TextInput
          className="mr-2 flex-1 rounded-lg border shadow-md border-gray-300 bg-white p-4"
          style={{ opacity: 0.5 }}
          placeholder="Add a task"
          placeholderTextColor={'#0000ff'}
          value={task}
          onChangeText={setTask}
          onSubmitEditing={addTask}
          returnKeyType="done"
        />
        <TouchableOpacity
          className={`justify-center rounded-lg p-4 ${canAdd ? 'bg-blue-500' : 'bg-blue-300'}`}
          onPress={addTask}
          disabled={!canAdd}>
          {adding ? <ActivityIndicator /> : <Text className="font-semibold text-white">Add</Text>}
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator />
        </View>
      ) : tasks.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-gray-500">No tasks yet. Add your first task!</Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const isEditing = editingId === item.id;

            return (
              <View className="mb-6 rounded-lg bg-white p-3 shadow border border-blue-500">
                {/* Row: text (or editor) + actions */}
                <View className="flex-row items-center">
                  {/* Left: text or input */}
                  {isEditing ? (
                    <TextInput
                      className="mr-3 flex-1 rounded-lg border border-gray-200 bg-white p-2"
                      value={editingText}
                      onChangeText={setEditingText}
                      autoFocus
                      returnKeyType="done"
                      onSubmitEditing={saveEdit}
                    />
                  ) : (
                    <TouchableOpacity className="mr-3 flex-1" onPress={() => toggleTask(item.id)}>
                      <Text
                        className={`text-lg ${item.completed ? 'text-gray-500 line-through' : ''}`}>
                        {item.text}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {/* Actions */}
                  {isEditing ? (
                    <>
                      <TouchableOpacity
                        className="ml-2 rounded-full bg-green-500 p-2"
                        onPress={saveEdit}
                        disabled={savingEdit}>
                        {savingEdit ? (
                          <ActivityIndicator color="#fff" />
                        ) : (
                          <Ionicons name="checkmark" size={18} color="white" />
                        )}
                      </TouchableOpacity>
                      <TouchableOpacity
                        className="ml-2 rounded-full bg-gray-400 p-2"
                        onPress={cancelEdit}>
                        <Ionicons name="close" size={18} color="white" />
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      <TouchableOpacity
                        className="ml-2 rounded-full bg-yellow-500 p-2"
                        onPress={() => startEdit(item)}>
                        <Ionicons name="pencil" size={18} color="white" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        className="ml-2 rounded-full bg-red-500 p-2"
                        onPress={() => deleteTask(item.id)}>
                        <Ionicons name="trash" size={18} color="white" />
                      </TouchableOpacity>
                    </>
                  )}
                </View>

                {/* Created at */}
                <Text className="mt-2 text-xs text-gray-500">
                  Created: {formatCreatedAt(item.createdAt ?? null)}
                </Text>
              </View>
            );
          }}
        />
      )}
    </View>
  );
};

export default TodoApp;
