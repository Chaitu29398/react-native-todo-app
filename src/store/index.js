import { configureStore } from '@reduxjs/toolkit';
import todoReducer from './todoSlice';

// Central Redux store for the application
// Currently managing todo-related state
export const store = configureStore({
  reducer: {
    todos: todoReducer,
  },
});
