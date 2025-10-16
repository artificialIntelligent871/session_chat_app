import { initializeApp } from "firebase/app";
import { getAuth, signInWithCustomToken } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Development Firebase Config

const firebaseConfig = {
  apiKey: "AIzaSyBhLn-NS0ZFtFNMC_twLpdgWuyr-Hhjvs8",
  authDomain: "chat-app-30b20.firebaseapp.com",
  databaseURL: "https://chat-app-30b20-default-rtdb.firebaseio.com",
  projectId: "chat-app-30b20",
  storageBucket: "chat-app-30b20.firebasestorage.app",
  messagingSenderId: "199822914386",
  appId: "1:199822914386:web:c97f865aa53ee09e2dc08b",
  measurementId: "G-V25L4Y26ZD",
};

// Production Firebase Config

// const firebaseConfig = {
//   apiKey: "AIzaSyBrIxTFPAsfxgDMg9HOzzOh8GOn9vltvwg",
//   authDomain: "chat-app-live-e19c0.firebaseapp.com",
//   databaseURL: "https://chat-app-live-e19c0-default-rtdb.firebaseio.com",
//   projectId: "chat-app-live-e19c0",
//   storageBucket: "chat-app-live-e19c0.firebasestorage.app",
//   messagingSenderId: "994396792773",
//   appId: "1:994396792773:web:e112a81ce07185c8274dac",
//   measurementId: "G-5QPKYV1631",
// };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

export { auth, db, signInWithCustomToken };
