import { createSlice } from '@reduxjs/toolkit';

// Redux slice responsible for managing todo related global state
const todoSlice = createSlice({
  name: 'todos',
  initialState: {
    items: [],      // List of todos coming from Firebase
    filter: 'ALL',  // Controls active filter (ALL / ACTIVE / DONE)
    loading: true,  // Used while initial data is being loaded
  },
  reducers: {
    // Updates todo list when Firestore data changes
    setTodos(state, action) {
      state.items = action.payload;
      state.loading = false;
    },

    // Updates filter state based on user selection
    setFilter(state, action) {
      state.filter = action.payload;
    },
  },
});

export const { setTodos, setFilter } = todoSlice.actions;
export default todoSlice.reducer;