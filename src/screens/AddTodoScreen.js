import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';
import firestore from '@react-native-firebase/firestore';

export default function AddTodoScreen({ navigation }) {
    const [title, setTitle] = useState('');

    // Creates a new todo entry in Firestore
    // Using server timestamps so sorting stays consistent across devices
    const addTodo = async () => {
        if (!title.trim()) return;

        await firestore().collection('todos').add({
            title: title.trim(),
            completed: false,
            createdAt: firestore.FieldValue.serverTimestamp(),
            updatedAt: firestore.FieldValue.serverTimestamp(),
            source: 'user',
        });

        navigation.goBack();
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>New Todo</Text>

            <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Enter todo"
                style={styles.input}
            />

            <TouchableOpacity style={styles.btn} onPress={addTodo}>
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
        marginTop: 25,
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
