// src/app/services/address.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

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
export class AddressService {
  private addresses = new BehaviorSubject<Address[]>([]);
  addresses$ = this.addresses.asObservable();

  constructor() {
    this.loadAddressesFromStorage();
  }

  getAddresses(): Address[] {
    return this.addresses.value;
  }

  getDefaultAddress(): Address | null {
    const addresses = this.getAddresses();
    return addresses.find(address => address.isDefault) || null;
  }

  loadAddressesFromStorage() {
    try {
      const addressesData = localStorage.getItem('chakoto_addresses');
      if (addressesData) {
        const addresses = JSON.parse(addressesData);
        this.addresses.next(addresses);
      } else {
        // Initialize with default addresses if none exist
        const defaultAddresses: Address[] = [
          {
            id: 1,
            label: 'Home',
            recipientName: 'Juan Dela Cruz',
            phoneNumber: '+63 912 345 6789',
            street: '123 Main Street, Brgy. Commonwealth',
            barangay: 'Commonwealth',
            city: 'Quezon City',
            province: 'Metro Manila',
            postalCode: '1121',
            landmark: 'Near Ever Gotesco Mall',
            isDefault: true
          },
          {
            id: 2,
            label: 'Work',
            recipientName: 'Juan Dela Cruz',
            phoneNumber: '+63 912 345 6789',
            street: '456 Business Avenue, Brgy. Poblacion',
            barangay: 'Poblacion',
            city: 'Makati City',
            province: 'Metro Manila',
            postalCode: '1210',
            landmark: 'Across from Greenbelt Mall',
            isDefault: false
          }
        ];
        this.addresses.next(defaultAddresses);
        this.saveAddressesToStorage();
      }
    } catch (error) {
      console.error('Error loading addresses from storage:', error);
      this.addresses.next([]);
    }
  }

  saveAddressesToStorage() {
    try {
      const addresses = this.getAddresses();
      localStorage.setItem('chakoto_addresses', JSON.stringify(addresses));
    } catch (error) {
      console.error('Error saving addresses to storage:', error);
    }
  }

  addAddress(address: Omit<Address, 'id'>): Address {
    const currentAddresses = this.getAddresses();
    const newId = Math.max(...currentAddresses.map(a => a.id), 0) + 1;
    
    // If this is the first address or set as default, make it default
    if (currentAddresses.length === 0 || address.isDefault) {
      currentAddresses.forEach(addr => addr.isDefault = false);
    }
    
    const newAddress = { ...address, id: newId };
    currentAddresses.push(newAddress);
    this.addresses.next([...currentAddresses]);
    this.saveAddressesToStorage();
    return newAddress;
  }

  updateAddress(id: number, updatedAddress: Partial<Address>): Address | null {
    const currentAddresses = this.getAddresses();
    const index = currentAddresses.findIndex(a => a.id === id);
    
    if (index !== -1) {
      // If setting as default, unset all others
      if (updatedAddress.isDefault) {
        currentAddresses.forEach(addr => addr.isDefault = false);
      }
      
      currentAddresses[index] = { ...currentAddresses[index], ...updatedAddress };
      this.addresses.next([...currentAddresses]);
      this.saveAddressesToStorage();
      return currentAddresses[index];
    }
    return null;
  }

  deleteAddress(id: number): boolean {
    const currentAddresses = this.getAddresses();
    const addressToDelete = currentAddresses.find(a => a.id === id);
    
    if (addressToDelete && addressToDelete.isDefault && currentAddresses.length > 1) {
      return false; // Cannot delete default address if there are others
    }
    
    const filteredAddresses = currentAddresses.filter(a => a.id !== id);
    this.addresses.next([...filteredAddresses]);
    this.saveAddressesToStorage();
    return true;
  }

  setDefaultAddress(id: number): boolean {
    const currentAddresses = this.getAddresses();
    const address = currentAddresses.find(a => a.id === id);
    
    if (address) {
      currentAddresses.forEach(addr => addr.isDefault = false);
      address.isDefault = true;
      this.addresses.next([...currentAddresses]);
      this.saveAddressesToStorage();
      return true;
    }
    return false;
  }
}