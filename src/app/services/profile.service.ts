import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService, User } from './auth.service';

export interface Address {
  id: number;
  label: string;
  recipientName: string;
  phoneNumber: string;
  street: string;
  barangay: string;
  city: string;
  province: string;
  postalCode: string;
  landmark?: string;
  isDefault: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private userSubject = new BehaviorSubject<User | null>(null);
  private addressesSubject = new BehaviorSubject<Address[]>([]);
  private settingsSubject = new BehaviorSubject<any>({
    notifications: true,
    emailUpdates: true,
    smsAlerts: false,
    orderUpdates: true,
    promotions: true
  });

  constructor(private authService: AuthService) {
    // Load data when user changes
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.loadUserDataFromStorage(user.id);
        this.loadSettingsFromStorage(user.id);
        this.loadAddressesFromStorage(user.id);
      } else {
        this.userSubject.next(null);
        this.addressesSubject.next([]);
        this.settingsSubject.next({
          notifications: true,
          emailUpdates: true,
          smsAlerts: false,
          orderUpdates: true,
          promotions: true
        });
      }
    });
  }

  // Observables
  get user$(): Observable<User | null> {
    return this.userSubject.asObservable();
  }

  get addresses$(): Observable<Address[]> {
    return this.addressesSubject.asObservable();
  }

  get settings$(): Observable<any> {
    return this.settingsSubject.asObservable();
  }

  // User methods
  setUser(user: User): void {
    this.userSubject.next(user);
    this.saveUserDataToStorage(user);
  }

  updateUser(userData: Partial<User>): void {
    const currentUser = this.userSubject.value;
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userData };
      this.userSubject.next(updatedUser);
      this.saveUserDataToStorage(updatedUser);
    }
  }

  // Address methods
  getEmptyAddress(): Partial<Address> {
    return {
      id: 0,
      label: '',
      recipientName: '',
      phoneNumber: '',
      street: '',
      barangay: '',
      city: '',
      province: 'Metro Manila',
      postalCode: '',
      landmark: '',
      isDefault: false
    };
  }

  setAddresses(addresses: Address[]): void {
    this.addressesSubject.next(addresses);
    this.saveAddressesToStorage(addresses);
  }

  addAddress(address: Address): void {
    const currentAddresses = [...this.addressesSubject.value];
    
    // If this is set as default, remove default from other addresses
    if (address.isDefault) {
      currentAddresses.forEach(addr => {
        addr.isDefault = false;
      });
    }
    
    // Generate a new ID
    const newId = currentAddresses.length > 0 
      ? Math.max(...currentAddresses.map(addr => addr.id)) + 1 
      : 1;
    
    const newAddress = { ...address, id: newId };
    currentAddresses.push(newAddress);
    
    this.addressesSubject.next(currentAddresses);
    this.saveAddressesToStorage(currentAddresses);
  }

  updateAddress(id: number, updatedAddress: Address): void {
    const currentAddresses = [...this.addressesSubject.value];
    const index = currentAddresses.findIndex(addr => addr.id === id);
    
    if (index !== -1) {
      // If this is set as default, remove default from other addresses
      if (updatedAddress.isDefault) {
        currentAddresses.forEach(addr => {
          if (addr.id !== id) {
            addr.isDefault = false;
          }
        });
      }
      
      currentAddresses[index] = { ...updatedAddress, id };
      this.addressesSubject.next(currentAddresses);
      this.saveAddressesToStorage(currentAddresses);
    }
  }

  deleteAddress(id: number): void {
    let currentAddresses = [...this.addressesSubject.value];
    const addressToDelete = currentAddresses.find(addr => addr.id === id);
    
    // Don't allow deletion if it's the only address
    if (currentAddresses.length <= 1) {
      throw new Error('Cannot delete the only address');
    }
    
    // If deleting the default address, set another one as default
    if (addressToDelete?.isDefault) {
      currentAddresses = currentAddresses.filter(addr => addr.id !== id);
      if (currentAddresses.length > 0) {
        currentAddresses[0].isDefault = true;
      }
    } else {
      currentAddresses = currentAddresses.filter(addr => addr.id !== id);
    }
    
    this.addressesSubject.next(currentAddresses);
    this.saveAddressesToStorage(currentAddresses);
  }

  setDefaultAddress(id: number): void {
    const currentAddresses = [...this.addressesSubject.value];
    
    // Remove default from all addresses
    currentAddresses.forEach(addr => {
      addr.isDefault = false;
    });
    
    // Set the selected address as default
    const index = currentAddresses.findIndex(addr => addr.id === id);
    if (index !== -1) {
      currentAddresses[index].isDefault = true;
      this.addressesSubject.next(currentAddresses);
      this.saveAddressesToStorage(currentAddresses);
    }
  }

  getFullAddress(address: Address): string {
    return `${address.street}, ${address.barangay}, ${address.city}, ${address.province}, ${address.postalCode}`;
  }

  validateAddressForm(address: Partial<Address>): { isValid: boolean; errors: any } {
    const errors = {
      recipientName: '',
      phoneNumber: '',
      street: '',
      barangay: '',
      city: '',
      province: '',
      postalCode: ''
    };
    
    let isValid = true;
    
    if (!address.recipientName || address.recipientName.trim() === '') {
      errors.recipientName = 'Recipient name is required';
      isValid = false;
    }
    
    if (!address.phoneNumber || address.phoneNumber.trim() === '') {
      errors.phoneNumber = 'Phone number is required';
      isValid = false;
    }
    
    if (!address.street || address.street.trim() === '') {
      errors.street = 'Street address is required';
      isValid = false;
    }
    
    if (!address.barangay || address.barangay.trim() === '') {
      errors.barangay = 'Barangay is required';
      isValid = false;
    }
    
    if (!address.city || address.city.trim() === '') {
      errors.city = 'City is required';
      isValid = false;
    }
    
    if (!address.province || address.province.trim() === '') {
      errors.province = 'Province is required';
      isValid = false;
    }
    
    if (!address.postalCode || address.postalCode.trim() === '') {
      errors.postalCode = 'Postal code is required';
      isValid = false;
    } else if (!/^\d{4}$/.test(address.postalCode)) {
      errors.postalCode = 'Postal code must be 4 digits';
      isValid = false;
    }
    
    return { isValid, errors };
  }

  // Settings methods
  setSettings(settings: any): void {
    this.settingsSubject.next(settings);
    this.saveSettingsToStorage(settings);
  }

  updateSetting(setting: string, value: boolean): void {
    const currentSettings = { ...this.settingsSubject.value };
    currentSettings[setting] = value;
    this.settingsSubject.next(currentSettings);
    this.saveSettingsToStorage(currentSettings);
  }

  // Profile validation
  validateProfileForm(user: any): { isValid: boolean; errors: any } {
    const errors = {
      name: '',
      email: '',
      phone: '',
      birthday: ''
    };
    
    let isValid = true;
    
    if (!user.name || user.name.trim() === '') {
      errors.name = 'Name is required';
      isValid = false;
    }
    
    if (!user.email || user.email.trim() === '') {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!/^\S+@\S+\.\S+$/.test(user.email)) {
      errors.email = 'Please enter a valid email';
      isValid = false;
    }
    
    if (!user.phone || user.phone.trim() === '') {
      errors.phone = 'Phone number is required';
      isValid = false;
    }
    
    return { isValid, errors };
  }

  // localStorage methods for user data
  private saveUserDataToStorage(user: User): void {
    try {
      const userId = this.authService.currentUserValue?.id;
      if (!userId) return;
      
      localStorage.setItem(`userData_${userId}`, JSON.stringify(user));
    } catch (error) {
      console.error('Error saving user data to localStorage:', error);
    }
  }

  // Made this method public to fix the compilation error
  public loadUserDataFromStorage(userId: number): void {
    try {
      const storedUser = localStorage.getItem(`userData_${userId}`);
      if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user) {
          this.userSubject.next(user);
        }
      }
    } catch (error) {
      console.error('Error loading user data from localStorage:', error);
    }
  }

  // localStorage methods for settings
  private saveSettingsToStorage(settings: any): void {
    try {
      const userId = this.authService.currentUserValue?.id;
      if (!userId) return;
      
      localStorage.setItem(`userSettings_${userId}`, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings to localStorage:', error);
    }
  }

  private loadSettingsFromStorage(userId: number): void {
    try {
      const storedSettings = localStorage.getItem(`userSettings_${userId}`);
      if (storedSettings) {
        const settings = JSON.parse(storedSettings);
        if (settings) {
          this.settingsSubject.next(settings);
        }
      }
    } catch (error) {
      console.error('Error loading settings from localStorage:', error);
    }
  }

  // localStorage methods for addresses
  private saveAddressesToStorage(addresses: Address[]): void {
    try {
      const userId = this.authService.currentUserValue?.id;
      if (!userId) return;
      
      localStorage.setItem(`userAddresses_${userId}`, JSON.stringify(addresses));
    } catch (error) {
      console.error('Error saving addresses to localStorage:', error);
    }
  }

  private loadAddressesFromStorage(userId: number): void {
    try {
      const storedAddresses = localStorage.getItem(`userAddresses_${userId}`);
      if (storedAddresses) {
        const addresses = JSON.parse(storedAddresses);
        if (addresses && addresses.length > 0) {
          this.addressesSubject.next(addresses);
        }
      }
    } catch (error) {
      console.error('Error loading addresses from localStorage:', error);
    }
  }
}