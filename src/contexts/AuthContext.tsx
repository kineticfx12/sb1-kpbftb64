import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  userEmail: string | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  setUserEmail: (email: string | null) => void;
  setIsLoggedIn: (value: boolean) => void;
  setIsAdmin: (value: boolean) => void;
  login: (email: string, isAdmin?: boolean) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [userEmail, setUserEmailState] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedInState] = useState(false);
  const [isAdmin, setIsAdminState] = useState(false);

  useEffect(() => {
    const savedIsLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const savedIsAdmin = localStorage.getItem('isAdmin') === 'true';
    const savedUserEmail = localStorage.getItem('userEmail');

    if (savedIsLoggedIn && savedUserEmail) {
      setUserEmailState(savedUserEmail);
      setIsLoggedInState(true);
      setIsAdminState(savedIsAdmin);
    }
  }, []);

  const setUserEmail = (email: string | null) => {
    setUserEmailState(email);
    if (email) {
      localStorage.setItem('userEmail', email);
    } else {
      localStorage.removeItem('userEmail');
    }
    window.dispatchEvent(new Event('auth-change'));
  };

  const setIsLoggedIn = (value: boolean) => {
    setIsLoggedInState(value);
    localStorage.setItem('isLoggedIn', value.toString());
    window.dispatchEvent(new Event('auth-change'));
  };

  const setIsAdmin = (value: boolean) => {
    setIsAdminState(value);
    localStorage.setItem('isAdmin', value.toString());
    window.dispatchEvent(new Event('auth-change'));
  };

  const login = (email: string, admin: boolean = false) => {
    setUserEmailState(email);
    setIsLoggedInState(true);
    setIsAdminState(admin);
    localStorage.setItem('userEmail', email);
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('isAdmin', admin.toString());
    window.dispatchEvent(new Event('auth-change'));
  };

  const logout = () => {
    setUserEmailState(null);
    setIsLoggedInState(false);
    setIsAdminState(false);
    localStorage.removeItem('userEmail');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('isAdmin');
    window.dispatchEvent(new Event('auth-change'));
  };

  return (
    <AuthContext.Provider
      value={{
        userEmail,
        isLoggedIn,
        isAdmin,
        setUserEmail,
        setIsLoggedIn,
        setIsAdmin,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
