import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

interface AuthContextType {
  user: User | any | null;
  studentData: any | null;
  role: 'admin' | 'student' | null;
  isLoading: boolean;
  logout: () => Promise<void>;
  loginAsStudent: (nisn: string, data: any) => void;
  loginAsAdmin: (username: string) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  studentData: null,
  role: null,
  isLoading: true,
  logout: async () => {},
  loginAsStudent: () => {},
  loginAsAdmin: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | any | null>(null);
  const [studentData, setStudentData] = useState<any | null>(null);
  const [role, setRole] = useState<'admin' | 'student' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Priority 1: Admin session explicitly set
    const savedAdmin = localStorage.getItem('admin_session');
    if (savedAdmin) {
      setUser({ email: savedAdmin });
      setRole('admin');
      setIsLoading(false);
      return;
    }

    // Priority 2: Student session or Firebase Auth (if any)
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Only keep if it's the known admin email
        if (firebaseUser.email === "alisabisax@gmail.com") {
          setUser(firebaseUser);
          setRole('admin');
        } else {
          await signOut(auth);
        }
      } else {
        const savedStudent = localStorage.getItem('student_session');
        if (savedStudent) {
          try {
            const data = JSON.parse(savedStudent);
            setStudentData(data);
            setRole('student');
          } catch (e) {
            localStorage.removeItem('student_session');
          }
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginAsStudent = (nisn: string, data: any) => {
    const sessionData = { ...data, nisn };
    localStorage.setItem('student_session', JSON.stringify(sessionData));
    setStudentData(sessionData);
    setRole('student');
  };

  const loginAsAdmin = (username: string) => {
    localStorage.setItem('admin_session', username);
    setUser({ email: username });
    setRole('admin');
  };

  const logout = async () => {
    if (role === 'admin') {
      await signOut(auth).catch(() => {});
      localStorage.removeItem('admin_session');
    }
    localStorage.removeItem('student_session');
    setUser(null);
    setStudentData(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, studentData, role, isLoading, logout, loginAsStudent, loginAsAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
