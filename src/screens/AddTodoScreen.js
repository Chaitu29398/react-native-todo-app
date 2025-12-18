import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { addTodo } from '../store/todoSlice';

export default function AddTodoScreen({ navigation }) {
  const [text, setText] = useState('');
  const dispatch = useDispatch();

  const onAdd = () => {
    if (!text.trim()) return;
    dispatch(addTodo(text.trim()));
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>New Todo</Text>

      <TextInput
        style={styles.input}
        placeholder="What do you need to do?"
        value={text}
        onChangeText={setText}
      />

      <TouchableOpacity style={styles.btn} onPress={onAdd}>
        <Text style={styles.btnText}>Add Todo</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
    fontSize: 15,
  },
  btn: {
    backgroundColor: '#4F46E5',
    padding: 14,
    borderRadius: 10,
  },
  btnText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
  },
});
