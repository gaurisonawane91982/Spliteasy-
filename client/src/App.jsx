
import { useState, useEffect } from "react";
import "./App.css";

import Auth from "./Auth";
import Groups from "./Groups";
import GroupExpenses from "./GroupExpenses";
import { apiRequest } from "./api";

function App() {
  const [user, setUser] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    async function checkLogin() {
      const token = localStorage.getItem("token");

      if (!token) {
        setCheckingAuth(false);
        return;
      }

      try {
        const data = await apiRequest("/auth/me");
        setUser(data.user);
      } catch (error) {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setCheckingAuth(false);
      }
    }

    checkLogin();
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
    setSelectedGroup(null);
  }

  if (checkingAuth) {
    return (
      <div className="app">
        <p>Loading SplitEasy...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h1>SplitEasy 💸</h1>
        <p>Split expenses. Share memories. Stay friends.</p>
      </header>

      {!user ? (
        <Auth onLogin={setUser} />
      ) : (
        <>
          <div className="card">
            <p>Welcome, {user.name}! 💗</p>
            <button onClick={handleLogout}>Logout</button>
          </div>

          {selectedGroup ? (
            <GroupExpenses
              group={selectedGroup}
              onBack={() => setSelectedGroup(null)}
            />
          ) : (
            <Groups
              user={user}
              onGroupSelect={setSelectedGroup}
            />
          )}
        </>
      )}

      <footer>
        <p>Made with ❤️ using React | SplitEasy</p>
      </footer>
    </div>
  );
}

export default App;
