import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyBwdre8PdlMPbFC_LC8UN7IOlm0GjyjAwI",
  authDomain: "pmonit-2a3ed.firebaseapp.com",
  databaseURL: "https://pmonit-2a3ed-default-rtdb.firebaseio.com",
  projectId: "pmonit-2a3ed",
  storageBucket: "pmonit-2a3ed.firebasestorage.app",
  messagingSenderId: "198742296769",
  appId: "1:198742296769:web:86aaf7bc16902e7f7c6c40",
  measurementId: "G-7YZSNHBD57"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export { database };
