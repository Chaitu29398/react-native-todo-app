import { createSlice } from '@reduxjs/toolkit';

const todoSlice = createSlice({
  name: 'todos',
  initialState: {
    items: [],
    filter: 'ALL',
    loading: true,
  },
  reducers: {
    setTodos(state, action) {
      state.items = action.payload;
      state.loading = false;
    },
    setFilter(state, action) {
      state.filter = action.payload;
    },
  },
});

export const { setTodos, setFilter } = todoSlice.actions;
export default todoSlice.reducer;