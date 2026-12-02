// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: 'Admin' | 'Staff' | 'Customer';
  status: 'Active' | 'Inactive';
  avatar: string;
  joinedDate: string;
  orders: number;
  rating: number;
  vip: boolean;
  customerNumber?: string;
  birthday?: string;
  gender?: string;
  tier?: string;
  points?: number;
  memberSince?: string;
  password?: string; // Only for storage, not exposed
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();
  
  private isGuestModeSubject = new BehaviorSubject<boolean>(false);
  public isGuestMode$: Observable<boolean> = this.isGuestModeSubject.asObservable();
  
  // Add a subject for all users (admin view)
  private allUsersSubject = new BehaviorSubject<User[]>([]);
  public allUsers$: Observable<User[]> = this.allUsersSubject.asObservable();
  
  constructor(private router: Router) {
    this.loadUserSession();
    this.loadGuestModeStatus();
    this.initializeDefaultUsers();
  }
  
  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }
  
  get isLoggedIn(): boolean {
    return !!this.currentUserValue && !this.isGuestModeSubject.value;
  }
  
  get isGuestMode(): boolean {
    return this.isGuestModeSubject.value;
  }
  
  // Set guest mode
  setGuestMode(isGuest: boolean): void {
    this.isGuestModeSubject.next(isGuest);
    localStorage.setItem('chakoto_guest_mode', JSON.stringify(isGuest));
    
    if (isGuest) {
      // Clear any existing user session when entering guest mode
      this.currentUserSubject.next(null);
      localStorage.removeItem('chakoto_user_session');
    }
  }
  
  // Load guest mode status from localStorage
  private loadGuestModeStatus(): void {
    try {
      const guestModeData = localStorage.getItem('chakoto_guest_mode');
      if (guestModeData) {
        const isGuest = JSON.parse(guestModeData);
        this.isGuestModeSubject.next(isGuest);
      }
    } catch (error) {
      console.error('Error loading guest mode status:', error);
      this.isGuestModeSubject.next(false);
    }
  }
  
  // Load user session from localStorage
  loadUserSession() {
    try {
      const userData = localStorage.getItem('chakoto_user_session');
      if (userData) {
        const user = JSON.parse(userData);
        // Remove password before setting as current user
        delete user.password;
        this.currentUserSubject.next(user);
        // If user is logged in, disable guest mode
        this.setGuestMode(false);
      }
    } catch (error) {
      console.error('Error loading user session:', error);
      this.logout();
    }
  }
  
  // Save user session to localStorage
  saveUserSession(user: User) {
    try {
      const userSession = { ...user };
      delete userSession.password; // Don't store password in session
      localStorage.setItem('chakoto_user_session', JSON.stringify(userSession));
      this.currentUserSubject.next(userSession);
      // Disable guest mode when user logs in
      this.setGuestMode(false);
    } catch (error) {
      console.error('Error saving user session:', error);
    }
  }
  
  // Initialize default users if none exist
  private initializeDefaultUsers() {
    const users = this.getUsersFromStorage();
    if (users.length === 0) {
      const defaultUsers: User[] = [
        { 
          id: 1, 
          name: 'Juan Dela Cruz', 
          email: 'admin@chakoto.com', 
          phone: '+63 918 345 6789', 
          role: 'Admin', 
          status: 'Active', 
          avatar: 'https://i.pravatar.cc/150?img=12', 
          joinedDate: '2022-11-20', 
          orders: 15, 
          rating: 4.9, 
          vip: false,
          password: 'admin123'
        },
        { 
          id: 2, 
          name: 'Maria Clara Santos', 
          email: 'maria.santos@gmail.com', 
          phone: '+63 917 234 5678', 
          role: 'Customer', 
          status: 'Active', 
          avatar: 'https://i.pravatar.cc/150?img=5', 
          joinedDate: '2023-01-15', 
          orders: 24, 
          rating: 4.8, 
          vip: true,
          password: 'password123'
        }
      ];
      this.saveUsersToStorage(defaultUsers);
      this.allUsersSubject.next(defaultUsers);
    } else {
      this.allUsersSubject.next(users);
    }
  }
  
  // Generate a unique customer number
  private generateCustomerNumber(): string {
    const year = new Date().getFullYear().toString().substr(-2);
    const random = Math.floor(10000000 + Math.random() * 90000000);
    return year + random.toString();
  }
  
  // Generate a unique user ID
  private generateUserId(): number {
    const users = this.getUsersFromStorage();
    return users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
  }
  
  // Login method
  async login(email: string, password: string): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      const users = this.getUsersFromStorage();
      const user = users.find(u => u.email === email);
      
      if (!user) {
        return { success: false, message: 'No account found with this email. Please sign up first.' };
      }
      
      if (user.password !== password) {
        return { success: false, message: 'Invalid password. Please try again.' };
      }
      
      // Create user session without password
      const userSession: User = { ...user };
      delete userSession.password;
      
      this.saveUserSession(userSession);
      return { success: true, message: 'Login successful!', user: userSession };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'An error occurred during login' };
    }
  }
  
  // Signup method
  async signup(userData: any): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      const users = this.getUsersFromStorage();
      
      // Check if email already exists
      if (users.some(u => u.email === userData.email)) {
        return { success: false, message: 'An account with this email already exists.' };
      }
      
      // Create new user
      const newUser: User = {
        id: this.generateUserId(),
        email: userData.email,
        name: userData.name,
        phone: userData.phone || '+63 9',
        role: 'Customer', // Default role for new registrations
        status: 'Active',   // Default status
        avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
        joinedDate: new Date().toISOString().split('T')[0],
        orders: 0,
        rating: 0,
        vip: false,
        customerNumber: this.generateCustomerNumber(),
        birthday: userData.birthday || '',
        gender: userData.gender || '',
        tier: 'Bronze Member',
        points: 0,
        memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        password: userData.password
      };
      
      // Add to users array
      users.push(newUser);
      this.saveUsersToStorage(users);
      this.allUsersSubject.next([...users]);
      
      // Create user session without password
      const userSession: User = { ...newUser };
      delete userSession.password;
      
      this.saveUserSession(userSession);
      return { success: true, message: 'Account created successfully!', user: userSession };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: 'An error occurred during signup' };
    }
  }
  
  // Get all users (for admin)
  getUsersFromStorage(): User[] {
    try {
      const usersData = localStorage.getItem('chakoto_users');
      return usersData ? JSON.parse(usersData) : [];
    } catch (error) {
      console.error('Error getting users from storage:', error);
      return [];
    }
  }
  
  // Save users to storage
  saveUsersToStorage(users: User[]): void {
    try {
      localStorage.setItem('chakoto_users', JSON.stringify(users));
      this.allUsersSubject.next([...users]);
    } catch (error) {
      console.error('Error saving users to storage:', error);
    }
  }
  
  // Add or update user (for admin)
  saveUser(user: User): { success: boolean; message: string } {
    try {
      const users = this.getUsersFromStorage();
      const existingIndex = users.findIndex(u => u.id === user.id);
      
      if (existingIndex !== -1) {
        // Update existing user
        users[existingIndex] = user;
        
        // If this is the current user, update their session
        if (this.currentUserValue?.id === user.id) {
          const userSession = { ...user };
          delete userSession.password;
          this.saveUserSession(userSession);
        }
      } else {
        // Add new user
        users.push(user);
      }
      
      this.saveUsersToStorage(users);
      return { success: true, message: existingIndex !== -1 ? 'User updated successfully' : 'User added successfully' };
    } catch (error) {
      console.error('Error saving user:', error);
      return { success: false, message: 'An error occurred while saving the user' };
    }
  }
  
  // Delete user
  async deleteUser(userId: number): Promise<{ success: boolean; message: string }> {
    try {
      const users = this.getUsersFromStorage();
      const userIndex = users.findIndex(u => u.id === userId);
      
      if (userIndex === -1) {
        return { success: false, message: 'User not found' };
      }
      
      const deletedUser = users[userIndex];
      
      // Remove user from array
      users.splice(userIndex, 1);
      this.saveUsersToStorage(users);
      
      // If the deleted user is the current user, log them out
      if (this.currentUserValue?.id === userId) {
        this.logout();
      }
      
      return { 
        success: true, 
        message: `Account for ${deletedUser.name} has been deleted successfully` 
      };
    } catch (error) {
      console.error('Delete user error:', error);
      return { success: false, message: 'An error occurred while deleting the account' };
    }
  }
  
  // Logout method
  logout() {
    this.currentUserSubject.next(null);
    this.setGuestMode(false);
    localStorage.removeItem('chakoto_user_session');
    this.router.navigate(['/login']);
  }
  
  // Method to check if user needs to login for a feature
  requireLogin(featureName: string = 'this feature'): boolean {
    if (this.isGuestMode || !this.isLoggedIn) {
      return false; // Indicates login is required
    }
    return true; // User is logged in
  }
}