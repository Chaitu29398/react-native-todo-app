import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchTodos = createAsyncThunk(
    'todos/fetch',
    async () => {
        const res = await fetch('https://jsonplaceholder.typicode.com/todos');
        const data = await res.json();
        const now = new Date().toISOString();

        return data.slice(0, 20).map(todo => ({
            id: todo.id,
            title: todo.title,
            completed: todo.completed,
            created_at: now,
            updated_at: now,
        }));
    }
);

let localId = 100000;

const todoSlice = createSlice({
    name: 'todos',
    initialState: {
        items: [],
        filter: 'ALL',
        sort: 'RECENT',
        loading: false,
    },
    reducers: {
        addTodo(state, action) {
            const now = new Date().toISOString();
            state.items.unshift({
                id: localId++,
                title: action.payload,
                completed: false,
                created_at: now,
                updated_at: now,
            });
        },
        toggleTodo(state, action) {
            const todo = state.items.find(t => t.id === action.payload);
            if (todo) {
                todo.completed = !todo.completed;
                todo.updated_at = new Date().toISOString();
            }
        },
        deleteTodo(state, action) {
            state.items = state.items.filter(t => t.id !== action.payload);
        },
        setFilter(state, action) {
            state.filter = action.payload;
        },
        setSort(state, action) {
            state.sort = action.payload;
        },
        editTodo(state, action) {
            const { id, title } = action.payload;
            const todo = state.items.find(t => t.id === id);
            if (todo) {
                todo.title = title;
                todo.updated_at = new Date().toISOString();
            }
        },

    },
    extraReducers: builder => {
        builder
            .addCase(fetchTodos.pending, state => {
                state.loading = true;
            })
            .addCase(fetchTodos.fulfilled, (state, action) => {
                state.items = action.payload;
                state.loading = false;
            })
            .addCase(fetchTodos.rejected, state => {
                state.loading = false;
            });
    },
});

export const {
    addTodo,
    toggleTodo,
    deleteTodo,
    setFilter,
    setSort,
    editTodo,
} = todoSlice.actions;

export default todoSlice.reducer;