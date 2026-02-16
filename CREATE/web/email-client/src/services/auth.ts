export const login = async (email: string, password: string): Promise<boolean> => {
  // Mock login
  if (password === 'password') { // Dummy check
    localStorage.setItem('user', JSON.stringify({ email }));
    return true;
  }
  return false;
};

export const logout = () => {
  localStorage.removeItem('user');
};

export const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};
