import Header from "./components/shared/Header";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Chat from "./pages/Chat";
import { useAuth } from "./context/context";

import styles from "./App.module.css";

function App() {
  const auth = useAuth();

  if (auth?.loading) {
    return <div className={styles.routes}>Loading...</div>; // show spinner/loader
  }

  return (
    <div>
      <Header />
      <main className={styles.routes}>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/chat"
            element={auth?.isLoggedIn ? <Chat /> : <Navigate to="/login" />}
          />

          <Route
            path="/login"
            element={!auth?.isLoggedIn ? <Login /> : <Navigate to="/chat" />}
          />

          <Route
            path="/signup"
            element={!auth?.isLoggedIn ? <Signup /> : <Navigate to="/chat" />}
          />

          {/* fallback route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
