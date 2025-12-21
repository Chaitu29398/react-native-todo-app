# Todo App (React Native)

A clean and practical Todo application built using React Native.  
This project demonstrates integration of API data, Firebase Firestore, Redux state management, and smooth UI interactions.

---

## 🚀 Features

- Fetches initial todo data from a public API
- Displays todos with filters (All / Active / Done)
- Add, edit, and delete todos using Firebase Firestore
- Real-time updates using Firestore listeners
- Sorting todos by most recent update or by ID
- Read-only API todos (visually disabled)
- Animations for toggle and delete actions
- Custom splash screen and app icon

---

## 🛠 Tech Stack

- React Native
- JavaScript (ES6)
- Redux Toolkit
- React Navigation (Native Stack)
- Firebase Firestore

---

## 📂 Project Structure
```text
src/
├─ screens/
│ ├─ MainScreen.js
│ └─ AddTodoScreen.js
├─ navigation/
│ └─ AppNavigator.js
├─ store/
│ ├─ todoSlice.js
│ └─ store.js
```

---

## ▶️ How to Run the Project

1. Install dependencies  
```bash
npm install
```

2. Start Metro bundler
```bash
npx react-native start
```

3. Run the app on Android
```bash
npx react-native run-android
```

---

## 👤 Author
Chaitanya Pathak
Developed as part of a React Native practical assignment.