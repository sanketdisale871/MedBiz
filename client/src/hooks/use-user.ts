import { useState, useEffect } from "react";

export function useUser() {
  const [user, setUser] = useState<any | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('currentUser');
      if (raw) setUser(JSON.parse(raw));
    } catch (e) {
      setUser(null);
    }
  }, []);

  function saveUser(u: any | null) {
    try {
      if (u === null) {
        localStorage.removeItem('currentUser');
      } else {
        localStorage.setItem('currentUser', JSON.stringify(u));
      }
      setUser(u);
    } catch (e) {
      // ignore
    }
  }

  return { user, setUser: saveUser };
}

