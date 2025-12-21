import React, { useEffect, useMemo, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Modal,
    TextInput,
    UIManager,
    Platform,
    LayoutAnimation,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { setFilter, setTodos } from '../store/todoSlice';
import firestore from '@react-native-firebase/firestore';

// Enable layout animation on Android explicitly
// This is required because Android disables it by default
if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Helper to identify API (read-only) todos
const isApiTodo = item => String(item.id).startsWith('api-');

export default function MainScreen({ navigation }) {

    const dispatch = useDispatch();

    // API todos are stored separately since they are read-only
    const [apiTodos, setApiTodos] = useState([]);

    // Controls sorting logic (Most recent / By ID)
    const [sortBy, setSortBy] = useState('RECENT');

    // Firebase todos are stored in Redux for global state access
    const { items, filter } = useSelector(state => state.todos);

    // State used for edit modal
    const [editVisible, setEditVisible] = useState(false);
    const [editText, setEditText] = useState('');
    const [editingTodoId, setEditingTodoId] = useState(null);

    // Fetch mock todos from API on first load
    // These are only used for initial/demo data
    useEffect(() => {
        const fetchApiTodos = async () => {
            try {
                const res = await fetch(
                    'https://jsonplaceholder.typicode.com/todos'
                );
                const data = await res.json();

                // Normalizing API data so it matches app structure
                const normalized = data.map(todo => ({
                    id: `api-${todo.id}`,
                    title: todo.title,
                    completed: todo.completed,
                    source: 'api',
                }));

                setApiTodos(normalized);
            } catch (e) {
                console.log('API fetch error', e);
            }
        };

        fetchApiTodos();
    }, []);

    // Real-time listener for Firestore todos
    // Any add/edit/delete reflects instantly in UI
    useEffect(() => {
        const unsubscribe = firestore()
            .collection('todos')
            .orderBy('createdAt', 'desc')
            .onSnapshot(snapshot => {
                const todos = snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        title: data.title,
                        completed: data.completed,
                        createdAt: data.createdAt?.toMillis() || Date.now(),
                        updatedAt: data.updatedAt?.toMillis() || Date.now(),
                    };
                });

                dispatch(setTodos(todos));
            });

        return unsubscribe;
    }, [dispatch]);

    // Combine API + Firebase todos and apply sorting
    // Updated todos appear on top when sorted by RECENT
    const combinedTodos = useMemo(() => {
        const list = [...apiTodos, ...items];

        if (sortBy === 'ID') {
            return list.sort((a, b) => {
                const aId = parseInt(String(a.id).replace('api-', ''), 10);
                const bId = parseInt(String(b.id).replace('api-', ''), 10);
                return aId - bId;
            });
        }

        return list.sort(
            (a, b) =>
                (b.updatedAt || b.createdAt || 0) -
                (a.updatedAt || a.createdAt || 0)
        );
    }, [apiTodos, items, sortBy]);

    // Apply filter based on completed status
    const visibleTodos = useMemo(() => {
        if (filter === 'ACTIVE') return combinedTodos.filter(t => !t.completed);
        if (filter === 'DONE') return combinedTodos.filter(t => t.completed);
        return combinedTodos;
    }, [combinedTodos, filter]);

    // Counts derived from combined dataset
    const totalCount = combinedTodos.length;
    const completedCount = combinedTodos.filter(t => t.completed).length;

    // Open edit modal only for Firebase todos
    const openEditModal = todo => {
        if (isApiTodo(todo)) return;
        setEditingTodoId(todo.id);
        setEditText(todo.title);
        setEditVisible(true);
    };

    const closeModal = () => {
        setEditVisible(false);
        setEditText('');
        setEditingTodoId(null);
    };

    // Save edited todo and update timestamp
    const saveEdit = async () => {
        if (!editText.trim()) return;

        await firestore()
            .collection('todos')
            .doc(editingTodoId)
            .update({
                title: editText.trim(),
                updatedAt: firestore.FieldValue.serverTimestamp(),
            });

        closeModal();
    };

    const isUnchanged =
        editText.trim() ===
        items.find(t => t.id === editingTodoId)?.title;

    // Toggle completion only for Firebase todos
    const toggleTodoFirebase = async item => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

        await firestore()
            .collection('todos')
            .doc(item.id)
            .update({
                completed: !item.completed,
                updatedAt: firestore.FieldValue.serverTimestamp(),
            });
    };

    // Delete todo from Firestore
    const deleteTodoFirebase = async id => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        await firestore().collection('todos').doc(id).delete();
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>My Todos</Text>
                <Text style={styles.subtitle}>
                    {totalCount} total • {completedCount} completed
                </Text>
            </View>

            {/* Filter controls */}
            <View style={styles.filters}>
                {['ALL', 'ACTIVE', 'DONE'].map(f => (
                    <TouchableOpacity
                        key={f}
                        onPress={() => dispatch(setFilter(f))}
                        style={[
                            styles.filterBtn,
                            filter === f && styles.activeFilter,
                        ]}
                    >
                        <Text
                            style={[
                                styles.filterText,
                                filter === f && styles.activeFilterText,
                            ]}
                        >
                            {f}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Sorting controls */}
            <View style={{ flexDirection: 'row', marginBottom: 12 }}>
                <TouchableOpacity onPress={() => setSortBy('RECENT')}>
                    <Text
                        style={{
                            marginRight: 16,
                            fontWeight: '600',
                            color: sortBy === 'RECENT' ? '#4F46E5' : '#6B7280',
                        }}
                    >
                        Most Recent
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setSortBy('ID')}>
                    <Text
                        style={{
                            fontWeight: '600',
                            color: sortBy === 'ID' ? '#4F46E5' : '#6B7280',
                        }}
                    >
                        By ID
                    </Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={visibleTodos}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={{ paddingBottom: 120 }}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <TouchableOpacity
                            style={[
                                styles.checkbox,
                                isApiTodo(item) && styles.disabledCheckbox,
                            ]}
                            onPress={() => toggleTodoFirebase(item)}
                            activeOpacity={isApiTodo(item) ? 1 : 0.7}
                        >
                            {item.completed && (
                                <Text
                                    style={[
                                        styles.check,
                                        isApiTodo(item) && styles.disabledCheck,
                                    ]}
                                >
                                    ✓
                                </Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={{ flex: 1 }}
                            onPress={() => openEditModal(item)}
                            activeOpacity={isApiTodo(item) ? 1 : 0.7}
                        >
                            <Text
                                style={[
                                    styles.todoText,
                                    item.completed && styles.completedText,
                                    isApiTodo(item) && styles.apiTodoText,
                                ]}
                            >
                                {item.title}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => {
                                if (isApiTodo(item)) return;
                                deleteTodoFirebase(item.id);
                            }}
                            activeOpacity={isApiTodo(item) ? 1 : 0.7}
                        >
                            <Text
                                style={[
                                    styles.delete,
                                    isApiTodo(item) && styles.disabledDelete,
                                ]}
                            >
                                ✕
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            />

            {/* Floating action button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('AddTodo')}
            >
                <Text style={styles.fabText}>＋</Text>
            </TouchableOpacity>

            {/* Edit modal */}
            <Modal visible={editVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Edit Todo</Text>

                        <TextInput
                            value={editText}
                            onChangeText={setEditText}
                            style={styles.modalInput}
                            autoFocus
                        />

                        <View style={styles.modalActions}>
                            <TouchableOpacity onPress={closeModal}>
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={saveEdit}
                                disabled={isUnchanged}
                                style={[
                                    styles.saveBtn,
                                    isUnchanged && { opacity: 0.5 },
                                ]}
                            >
                                <Text style={styles.saveText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F6FA',
        paddingHorizontal: 16,
        paddingTop: 32,
    },
    header: { marginBottom: 16 },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: '#111827',
    },
    subtitle: {
        marginTop: 4,
        color: '#6B7280',
        fontSize: 13,
        fontWeight: '500',
    },
    filters: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    filterBtn: {
        paddingVertical: 6,
        paddingHorizontal: 14,
        borderRadius: 16,
        backgroundColor: '#E5E7EB',
        marginRight: 8,
    },
    activeFilter: {
        backgroundColor: '#4F46E5',
    },
    filterText: {
        color: '#374151',
        fontSize: 12,
        fontWeight: '600',
    },
    activeFilterText: {
        color: '#FFFFFF',
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 14,
        borderRadius: 12,
        marginBottom: 10,
        elevation: 2,
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#4F46E5',
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    disabledCheckbox: {
        borderColor: '#D1D5DB',
        backgroundColor: '#F3F4F6',
    },
    check: {
        color: '#4F46E5',
        fontWeight: '700',
    },
    disabledCheck: {
        color: '#9CA3AF',
    },
    todoText: {
        color: '#111827',
        fontSize: 15,
    },
    apiTodoText: {
        color: '#9CA3AF',
    },
    completedText: {
        textDecorationLine: 'line-through',
        color: '#9CA3AF',
    },
    delete: {
        color: '#EF4444',
        fontSize: 18,
        marginLeft: 12,
    },
    disabledDelete: {
        color: '#D1D5DB',
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#4F46E5',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
    },
    fabText: {
        color: '#FFFFFF',
        fontSize: 28,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalCard: {
        width: '85%',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 12,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 12,
        fontSize: 15,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 16,
        marginTop: 16,
    },
    cancelText: {
        color: '#6B7280',
        fontWeight: '600',
    },
    saveBtn: {
        backgroundColor: '#4F46E5',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    },
    saveText: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
});
