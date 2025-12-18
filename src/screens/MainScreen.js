import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTodos,
  toggleTodo,
  deleteTodo,
  editTodo,
  setFilter,
} from '../store/todoSlice';

export default function MainScreen({ navigation }) {
  const dispatch = useDispatch();
  const { items, filter } = useSelector(state => state.todos);

  const [editVisible, setEditVisible] = useState(false);
  const [editText, setEditText] = useState('');
  const [editingTodoId, setEditingTodoId] = useState(null);

  useEffect(() => {
    if (items.length === 0) {
      dispatch(fetchTodos());
    }
  }, [dispatch, items.length]);

  const visibleTodos = useMemo(() => {
    if (filter === 'ACTIVE') return items.filter(t => !t.completed);
    if (filter === 'DONE') return items.filter(t => t.completed);
    return items;
  }, [items, filter]);

  const completedCount = items.filter(t => t.completed).length;

  const openEditModal = todo => {
    setEditingTodoId(todo.id);
    setEditText(todo.title);
    setEditVisible(true);
  };

  const closeModal = () => {
    setEditVisible(false);
    setEditText('');
    setEditingTodoId(null);
  };

  const saveEdit = () => {
    if (!editText.trim()) return;
    dispatch(editTodo({ id: editingTodoId, title: editText.trim() }));
    closeModal();
  };

  const isUnchanged =
    editText.trim() ===
    items.find(t => t.id === editingTodoId)?.title;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Todos</Text>
        <Text style={styles.subtitle}>
          {items.length} total • {completedCount} completed
        </Text>
      </View>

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

      <FlatList
        data={visibleTodos}
        keyExtractor={item => item.id.toString()}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 120 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => dispatch(toggleTodo(item.id))}
            >
              {item.completed && <Text style={styles.check}>✓</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => openEditModal(item)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.todoText,
                  item.completed && styles.completedText,
                ]}
                numberOfLines={2}
              >
                {item.title}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => dispatch(deleteTodo(item.id))}
              activeOpacity={0.7}
            >
              <Text style={styles.delete}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTodo')}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      {/* Edit Modal */}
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
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    color: '#6B7280',
    marginTop: 4,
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
  check: {
    color: '#4F46E5',
    fontWeight: '700',
  },
  todoText: {
    color: '#111827',
    fontSize: 15,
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
    alignItems: 'center',
    marginTop: 16,
    gap: 16,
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
