import { useState } from "react";
import AuthPage from "../features/auth/AuthPage";
import Sidebar from "../features/chat/components/Sidebar";

const AUTH_TOKEN_KEY = "auth_token";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem(AUTH_TOKEN_KEY))
  );

  const handleAuthenticated = (authToken: string) => {
    localStorage.setItem(AUTH_TOKEN_KEY, authToken);
    setIsAuthenticated(true);
  };

  return (
    <main>
      {isAuthenticated ? (
        <Sidebar />
      ) : (
        <AuthPage onAuthenticated={handleAuthenticated} />
      )}
    </main>
  );
}
