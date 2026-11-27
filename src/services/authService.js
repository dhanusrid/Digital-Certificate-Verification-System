import { STORAGE_KEYS, initializeDemoDatabase, readStorage, writeStorage } from './storageService';

initializeDemoDatabase();

export const authService = {
  getSession() {
    return readStorage(STORAGE_KEYS.SESSION, null);
  },

  getAllUsers() {
    return readStorage(STORAGE_KEYS.USERS, []);
  },

  login(email, password, expectedRole = null) {
    const users = this.getAllUsers();
    const normalizedEmail = email.trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user) {
      throw new Error('No demo account found with this email address.');
    }
    if (user.password !== password) {
      throw new Error('Incorrect password. Please check your credentials.');
    }
    if (expectedRole && user.role !== expectedRole) {
      throw new Error(
        expectedRole === 'admin'
          ? 'This account does not have administrator privileges.'
          : 'Please use the Admin Demo Login for administrator accounts.'
      );
    }
    if (user.status === 'Suspended') {
      throw new Error('This demo account is currently suspended.');
    }

    const sessionUser = { ...user };
    delete sessionUser.password;
    writeStorage(STORAGE_KEYS.SESSION, sessionUser);
    return sessionUser;
  },

  register({ name, email, password, studentId, organization }) {
    const users = this.getAllUsers();
    const normalizedEmail = email.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const newUser = {
      id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'user',
      studentId: studentId?.trim() || `STU-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      organization: organization?.trim() || 'Independent Learner',
      phone: '',
      bio: 'Digital Credential Holder',
      avatar: '',
      status: 'Active',
      joinedAt: new Date().toISOString().split('T')[0],
      notifications: {
        emailVerification: true,
        expiryAlerts: true,
        securityDigest: false,
      },
    };

    const updatedUsers = [...users, newUser];
    writeStorage(STORAGE_KEYS.USERS, updatedUsers);

    const sessionUser = { ...newUser };
    delete sessionUser.password;
    writeStorage(STORAGE_KEYS.SESSION, sessionUser);
    return sessionUser;
  },

  updateProfile(userId, updates) {
    const users = this.getAllUsers();
    let updatedUser = null;
    const nextUsers = users.map((u) => {
      if (u.id === userId) {
        updatedUser = { ...u, ...updates };
        return updatedUser;
      }
      return u;
    });
    writeStorage(STORAGE_KEYS.USERS, nextUsers);

    const currentSession = this.getSession();
    if (currentSession && currentSession.id === userId && updatedUser) {
      const safeUser = { ...updatedUser };
      delete safeUser.password;
      writeStorage(STORAGE_KEYS.SESSION, safeUser);
      return safeUser;
    }
    return updatedUser;
  },

  updatePassword(userId, currentPassword, newPassword) {
    const users = this.getAllUsers();
    const target = users.find((u) => u.id === userId);
    if (!target) throw new Error('User not found.');
    if (target.password !== currentPassword) {
      throw new Error('Current password is incorrect.');
    }
    const nextUsers = users.map((u) => (u.id === userId ? { ...u, password: newPassword } : u));
    writeStorage(STORAGE_KEYS.USERS, nextUsers);
  },

  toggleUserStatus(userId) {
    const users = this.getAllUsers();
    const nextUsers = users.map((u) =>
      u.id === userId ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' } : u
    );
    writeStorage(STORAGE_KEYS.USERS, nextUsers);
    return nextUsers;
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },
};
