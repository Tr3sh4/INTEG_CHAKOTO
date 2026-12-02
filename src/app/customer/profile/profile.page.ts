// src/app/pages/profile/profile.page.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { IonicModule, ToastController, AlertController, LoadingController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfileService } from '../../services/profile.service';
import { OrderService, Order } from '../../services/order.service';
import { AuthService, User } from '../../services/auth.service';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { Platform } from '@ionic/angular';

interface Address {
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

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss']
})
export class ProfilePage implements OnInit, OnDestroy {
  menuOpen = false;
  activeTab = 'account';
  showOrderDetails = false;
  showAddressForm = false;
  isEditingAddress = false;
  isLoggedIn = false;
  
  // Observables
  user$: Observable<User | null>;
  orders$: Observable<Order[]>;
  addresses$: Observable<Address[]>;
  settings$: Observable<any>;
  
  // User Data
  user: User | null = null;
  settings: any;
  addresses: Address[] = [];
  
  // Order statistics
  stats = {
    totalOrders: 0,
    completed: 0,
    cancelled: 0,
    totalSpent: 0
  };
  
  // Edit mode
  isEditing = false;
  editedUser: Partial<User> = {};
  
  // Selected order for details
  selectedOrder: Order | null = null;
  
  // Address form
  addressForm: Address;
  editingAddressId: number | null = null;
  
  // Form validation errors
  formErrors = {
    name: '',
    email: '',
    phone: '',
    birthday: ''
  };

  addressFormErrors = {
    recipientName: '',
    phoneNumber: '',
    street: '',
    barangay: '',
    city: '',
    province: '',
    postalCode: ''
  };

  // Camera properties
  cameraStream: MediaStream | null = null;
  isCameraActive = false;
  showCameraModal = false;

  constructor(
    private profileService: ProfileService,
    private orderService: OrderService,
    private toastController: ToastController,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private router: Router,
    private authService: AuthService,
    private platform: Platform
  ) {
    this.user$ = this.authService.currentUser$;
    this.orders$ = this.orderService.orders$;
    this.addresses$ = this.profileService.addresses$;
    this.settings$ = this.profileService.settings$;
    
    this.addressForm = this.profileService.getEmptyAddress() as Address;
  }

  ngOnInit() {
    // Check login status immediately
    this.isLoggedIn = this.authService.isLoggedIn;
    console.log('Profile page - isLoggedIn:', this.isLoggedIn);
    
    if (!this.isLoggedIn) {
      // Use setTimeout to ensure component is fully loaded
      setTimeout(() => {
        this.showLoginPrompt();
      }, 100);
      return; // Stop execution if not logged in
    }
    
    // Only initialize data if logged in
    this.initializeData();
  }

  ngOnDestroy() {
    // Clean up camera stream when component is destroyed
    this.stopCamera();
  }

  initializeData() {
    // Initialize data from observables
    this.user$.subscribe(user => {
      this.user = user;
      this.editedUser = { ...user };
    });
    
    this.settings$.subscribe(settings => {
      this.settings = settings;
    });
    
    // Subscribe to addresses to have a local copy for template operations
    this.addresses$.subscribe(addresses => {
      this.addresses = addresses;
    });
    
    // Subscribe to orders to calculate statistics
    this.orderService.orders$.subscribe(orders => {
      this.calculateOrderStats(orders);
    });
  }

  async showLoginPrompt() {
    console.log('Creating login alert...');
    
    const alert = await this.alertController.create({
      header: 'Login Required',
      message: 'Please login to view your profile',
      backdropDismiss: false,
      buttons: [
        {
          text: 'CANCEL',
          role: 'cancel',
          handler: () => {
            console.log('CANCEL clicked');
            // Use window.location to force navigation
            window.location.href = '/home';
            return true;
          }
        },
        {
          text: 'LOGIN',
          handler: () => {
            console.log('LOGIN clicked');
            // Use window.location to force navigation
            window.location.href = '/login';
            return true;
          }
        }
      ]
    });
    
    console.log('Presenting alert...');
    await alert.present();
  }

  // Calculate order statistics
  calculateOrderStats(orders: Order[]) {
    this.stats.totalOrders = orders.length;
    this.stats.completed = orders.filter(order => order.status === 'delivered').length;
    this.stats.cancelled = orders.filter(order => order.status === 'cancelled').length;
    this.stats.totalSpent = orders
      .filter(order => order.status === 'delivered')
      .reduce((sum, order) => sum + order.total, 0);
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  setTab(tab: string) {
    this.activeTab = tab;
    this.showOrderDetails = false;
    this.showAddressForm = false;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'delivered': return 'success';
      case 'pending': return 'warning';
      case 'preparing': 
      case 'ready': return 'primary';
      case 'cancelled': return 'danger';
      default: return 'medium';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'delivered': return 'checkmark-circle';
      case 'pending': return 'time';
      case 'preparing': 
      case 'ready': return 'hourglass';
      case 'cancelled': return 'close-circle';
      default: return 'help-circle';
    }
  }

  toggleEditMode() {
    if (!this.isLoggedIn) {
      this.showLoginPrompt();
      return;
    }
    
    if (this.isEditing) {
      // Validate and save changes
      const validation = this.profileService.validateProfileForm(this.editedUser);
      if (validation.isValid) {
        // Update user in AuthService
        if (this.user) {
          const updatedUser = { ...this.user, ...this.editedUser };
          const result = this.authService.saveUser(updatedUser);
          
          if (result.success) {
            // Update current session
            this.authService.saveUserSession(updatedUser);
            this.isEditing = false;
            this.showToast('Profile updated successfully!', 'success');
          } else {
            this.showToast(result.message, 'danger');
          }
        }
      } else {
        this.formErrors = validation.errors;
        this.showToast('Please fix errors in form', 'danger');
      }
    } else {
      // Enter edit mode
      this.editedUser = { ...this.user };
      this.isEditing = true;
      this.formErrors = { name: '', email: '', phone: '', birthday: '' };
    }
  }

  cancelEdit() {
    this.isEditing = false;
    this.editedUser = { ...this.user };
    this.formErrors = { name: '', email: '', phone: '', birthday: '' };
  }

  // Enhanced changeAvatar method with options
  async changeAvatar() {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    // Show options for both camera and gallery
    const alert = await this.alertController.create({
      header: 'Change Profile Picture',
      message: 'Choose how you want to update your profile picture',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Take Photo',
          handler: () => {
            this.openCamera();
          }
        },
        {
          text: 'Choose from Gallery',
          handler: () => {
            this.pickFromGallery();
          }
        }
      ]
    });
    await alert.present();
  }

  // Open camera with preview
  async openCamera() {
    try {
      // Check if camera is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.showToast('Camera is not available on this device', 'danger');
        return;
      }

      const loading = await this.loadingController.create({
        message: 'Opening camera...',
        spinner: 'crescent'
      });
      await loading.present();

      try {
        // Get camera stream
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: 'user',
            width: { ideal: 1280, max: 1920 },
            height: { ideal: 720, max: 1080 }
          },
          audio: false // Disable audio to prevent issues
        });
        
        this.cameraStream = stream;
        this.isCameraActive = true;
        
        await loading.dismiss();
        
        // Show camera modal
        this.showCameraModal = true;
        
        // Wait for modal to be rendered, then setup video
        setTimeout(() => {
          this.setupCameraPreview(stream);
        }, 100);
        
      } catch (error) {
        await loading.dismiss();
        if (error instanceof Error && error.name === 'NotAllowedError') {
          this.showToast('Camera access denied. Please allow camera access and try again.', 'danger');
        } else if (error instanceof Error && error.name === 'NotFoundError') {
          this.showToast('No camera device found. Please check your device.', 'danger');
        } else {
          this.showToast('Failed to access camera. Please try again.', 'danger');
        }
        console.error('Camera error:', error);
      }
    } catch (error) {
      this.loadingController.dismiss();
      this.showToast('Failed to open camera. Please try again.', 'danger');
      console.error('Camera error:', error);
    }
  }

  // Setup camera preview with proper centering
  setupCameraPreview(stream: MediaStream) {
    const videoElement = document.getElementById('camera-preview') as HTMLVideoElement;
    const container = document.querySelector('.camera-preview-container') as HTMLElement;
    
    if (videoElement && container) {
      // Set the stream
      videoElement.srcObject = stream;
      
      // Wait for video metadata to load
      videoElement.onloadedmetadata = () => {
        // Get video dimensions
        const videoWidth = videoElement.videoWidth;
        const videoHeight = videoElement.videoHeight;
        
        // Get container dimensions
        const containerRect = container.getBoundingClientRect();
        const containerWidth = containerRect.width;
        const containerHeight = containerRect.height;
        
        // Calculate scale to fit container while maintaining aspect ratio
        const scaleX = containerWidth / videoWidth;
        const scaleY = containerHeight / videoHeight;
        const scale = Math.min(scaleX, scaleY);
        
        // Calculate centered dimensions
        const scaledWidth = videoWidth * scale;
        const scaledHeight = videoHeight * scale;
        
        // Apply styles to center the video
        videoElement.style.width = `${scaledWidth}px`;
        videoElement.style.height = `${scaledHeight}px`;
        videoElement.style.position = 'absolute';
        videoElement.style.top = '50%';
        videoElement.style.left = '50%';
        videoElement.style.transform = 'translate(-50%, -50%) scaleX(-1)';
        videoElement.style.objectFit = 'cover';
        
        // Play the video
        videoElement.play().catch(err => {
          console.error('Video play error:', err);
        });
      };
    }
  }

  // Capture photo from video stream
  capturePhoto() {
    try {
      const videoElement = document.getElementById('camera-preview') as HTMLVideoElement;
      if (!videoElement) {
        this.showToast('Camera preview not ready', 'danger');
        return;
      }

      // Create canvas for capturing
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      // Set canvas dimensions to match video
      canvas.width = videoElement.videoWidth;
      canvas.height = videoElement.videoHeight;
      
      // Draw video frame to canvas (flipped horizontally for mirror effect)
      context?.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
      
      // Get data URL
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      
      // Add capture feedback
      this.showCaptureFeedback();
      
      // Stop camera and close modal after a short delay
      setTimeout(() => {
        this.closeCamera();
        // Process and save the image
        this.processAndSaveImage(dataUrl);
      }, 300);
      
    } catch (error) {
      this.showToast('Failed to capture photo. Please try again.', 'danger');
      console.error('Capture error:', error);
    }
  }

  // Show visual feedback when capturing
  showCaptureFeedback() {
    const videoElement = document.getElementById('camera-preview') as HTMLVideoElement;
    if (videoElement) {
      // Flash effect
      videoElement.style.opacity = '0.3';
      videoElement.style.filter = 'brightness(2)';
      
      setTimeout(() => {
        videoElement.style.opacity = '1';
        videoElement.style.filter = 'none';
      }, 200);
    }
  }

  // Close camera modal and stop stream
  closeCamera() {
    this.showCameraModal = false;
    this.stopCamera();
  }

  // Stop camera stream
  stopCamera() {
    if (this.cameraStream) {
      this.cameraStream.getTracks().forEach(track => {
        track.stop();
      });
      this.cameraStream = null;
      this.isCameraActive = false;
    }
  }

  // Pick an image from gallery
  async pickFromGallery() {
    try {
      const loading = await this.loadingController.create({
        message: 'Opening gallery...',
        spinner: 'crescent'
      });
      await loading.present();

      // Create file input
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.addEventListener('change', (event) => {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (file) {
          this.processFile(file);
        }
        loading.dismiss();
      });
      
      // Trigger file input
      fileInput.click();
    } catch (error) {
      this.loadingController.dismiss();
      this.showToast('Failed to open gallery. Please try again.', 'danger');
      console.error('Gallery error:', error);
    }
  }

  // Process file from file input
  async processFile(file: File) {
    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.showToast('Please select a valid image file', 'danger');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.showToast('Image size should be less than 5MB', 'danger');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        this.processAndSaveImage(dataUrl);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      this.showToast('Failed to process image. Please try again.', 'danger');
      console.error('File processing error:', error);
    }
  }

  // Process and save image
  async processAndSaveImage(dataUrl: string) {
    try {
      if (!this.user) return;
      
      // Create a temporary image element to resize if needed
      const img = new Image();
      img.onload = async () => {
        // Create a canvas to resize image if needed
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set maximum dimensions
        const maxWidth = 500;
        const maxHeight = 500;
        let width = img.width;
        let height = img.height;
        
        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Draw image
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Get data URL
        const resizedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        
        // Save the image
        await this.saveProfileImage(resizedDataUrl);
      };
      img.src = dataUrl;
    } catch (error) {
      this.showToast('Failed to process image. Please try again.', 'danger');
      console.error('Image processing error:', error);
    }
  }

  // Save profile image
  async saveProfileImage(dataUrl: string) {
    try {
      if (!this.user) return;
      
      // Generate a unique filename
      const fileName = `avatar_${this.user.id}_${Date.now()}.jpg`;
      
      // Save to local storage for demo purposes
      // In a real app, you would upload to a server
      const savedImages = JSON.parse(localStorage.getItem('profileImages') || '{}');
      savedImages[this.user.id] = dataUrl;
      localStorage.setItem('profileImages', JSON.stringify(savedImages));
      
      // Update user profile with new avatar
      const updatedUser = { 
        ...this.user, 
        avatar: dataUrl 
      };
      
      // Save to AuthService
      const result = this.authService.saveUser(updatedUser);
      
      if (result.success) {
        // Update current session
        this.authService.saveUserSession(updatedUser);
        this.user = updatedUser;
        this.showToast('Profile picture updated successfully!', 'success');
      } else {
        this.showToast(result.message, 'danger');
      }
    } catch (error) {
      this.showToast('Failed to save profile picture. Please try again.', 'danger');
      console.error('Save image error:', error);
    }
  }

  // Order Details
  viewOrder(order: Order) {
    if (!this.isLoggedIn) {
      this.showLoginPrompt();
      return;
    }
    
    this.selectedOrder = order;
    this.showOrderDetails = true;
  }

  closeOrderDetails() {
    this.showOrderDetails = false;
    this.selectedOrder = null;
  }

  async reorder(order: Order) {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    const alert = await this.alertController.create({
      header: 'Reorder Items',
      message: `Do you want to add all items from order ${order.orderNumber} to your cart?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Add to Cart',
          handler: () => {
            // In a real app, you would add items to cart service
            this.showToast(`${order.items.length} items added to cart!`, 'success');
          }
        }
      ]
    });
    await alert.present();
  }

  async trackOrder(order: Order) {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    // Show order status since tracking might not be available
    this.showToast(`Order ${order.orderNumber} is currently ${order.status}`, 'primary');
  }

  getOrderItemsCount(order: Order): number {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  // Address Management
  showAddAddressForm() {
    if (!this.isLoggedIn) {
      this.showLoginPrompt();
      return;
    }
    
    this.addressForm = this.profileService.getEmptyAddress() as Address;
    this.isEditingAddress = false;
    this.editingAddressId = null;
    this.showAddressForm = true;
    this.addressFormErrors = {
      recipientName: '',
      phoneNumber: '',
      street: '',
      barangay: '',
      city: '',
      province: '',
      postalCode: ''
    };
  }

  showEditAddressForm(address: Address) {
    if (!this.isLoggedIn) {
      this.showLoginPrompt();
      return;
    }
    
    this.addressForm = { ...address };
    this.isEditingAddress = true;
    this.editingAddressId = address.id;
    this.showAddressForm = true;
    this.addressFormErrors = {
      recipientName: '',
      phoneNumber: '',
      street: '',
      barangay: '',
      city: '',
      province: '',
      postalCode: ''
    };
  }

  closeAddressForm() {
    this.showAddressForm = false;
    this.addressForm = this.profileService.getEmptyAddress() as Address;
    this.isEditingAddress = false;
    this.editingAddressId = null;
    this.addressFormErrors = {
      recipientName: '',
      phoneNumber: '',
      street: '',
      barangay: '',
      city: '',
      province: '',
      postalCode: ''
    };
  }

  async saveAddress() {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    const validation = this.profileService.validateAddressForm(this.addressForm);
    if (!validation.isValid) {
      this.addressFormErrors = validation.errors;
      this.showToast('Please fix errors in form', 'danger');
      return;
    }

    if (this.isEditingAddress && this.editingAddressId) {
      // Update existing address
      this.profileService.updateAddress(this.editingAddressId, this.addressForm);
      this.showToast('Address updated successfully!', 'success');
    } else {
      // Add new address
      this.profileService.addAddress(this.addressForm);
      this.showToast('Address added successfully!', 'success');
    }

    this.closeAddressForm();
  }

  setDefaultAddress(address: Address) {
    if (!this.isLoggedIn) {
      this.showLoginPrompt();
      return;
    }
    
    this.profileService.setDefaultAddress(address.id);
    this.showToast(`${address.label} set as default address`, 'success');
  }

  async deleteAddress(address: Address) {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    try {
      const alert = await this.alertController.create({
        header: 'Delete Address',
        message: `Are you sure you want to delete "${address.label}"?`,
        buttons: [
          { text: 'Cancel', role: 'cancel' },
          {
            text: 'Delete',
            role: 'destructive',
            handler: () => {
              this.profileService.deleteAddress(address.id);
              this.showToast('Address deleted successfully', 'success');
            }
          }
        ]
      });
      await alert.present();
    } catch (error: any) {
      this.showToast(error.message || 'Failed to delete address', 'warning');
    }
  }

  getFullAddress(address: Address): string {
    return this.profileService.getFullAddress(address);
  }

  toggleSetting(setting: string) {
    if (!this.isLoggedIn) {
      this.showLoginPrompt();
      return;
    }
    
    this.profileService.updateSetting(setting as any, (this.settings as any)[setting]);
    const settingName = setting.replace(/([A-Z])/g, ' $1').trim();
    this.showToast(`${settingName} ${(this.settings as any)[setting] ? 'enabled' : 'disabled'}`, 'primary');
  }

  async changePassword() {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    const alert = await this.alertController.create({
      header: 'Change Password',
      inputs: [
        {
          name: 'current',
          type: 'password',
          placeholder: 'Current Password',
          attributes: { minlength: 6 }
        },
        {
          name: 'new',
          type: 'password',
          placeholder: 'New Password (min. 6 characters)',
          attributes: { minlength: 6 }
        },
        {
          name: 'confirm',
          type: 'password',
          placeholder: 'Confirm New Password',
          attributes: { minlength: 6 }
        }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Change Password',
          handler: async (data) => {
            if (!data.current || !data.new || !data.confirm) {
              this.showToast('All fields are required', 'danger');
              return false;
            }
            if (data.new.length < 6) {
              this.showToast('Password must be at least 6 characters', 'danger');
              return false;
            }
            if (data.new !== data.confirm) {
              this.showToast('New passwords do not match', 'danger');
              return false;
            }
            
            // Update password in AuthService
            if (this.user) {
              const users = this.authService.getUsersFromStorage();
              const userIndex = users.findIndex(u => u.id === this.user!.id);
              
              if (userIndex !== -1) {
                // In a real app, you would verify the current password
                // For demo purposes, we'll just update it
                users[userIndex].password = data.new;
                this.authService.saveUsersToStorage(users);
                this.showToast('Password changed successfully!', 'success');
              } else {
                this.showToast('User not found', 'danger');
              }
            }
            
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteAccount() {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    const alert = await this.alertController.create({
      header: 'Delete Account',
      message: 'Are you sure you want to permanently delete your account? This action cannot be undone and all your data will be lost.',
      inputs: [
        {
          name: 'confirmation',
          type: 'text',
          placeholder: 'Type DELETE to confirm'
        }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete Account',
          role: 'destructive',
          handler: async (data) => {
            // Check for correct confirmation text
            if (data.confirmation === 'DELETE') {
              // Show loading indicator
              const loading = await this.loadingController.create({
                message: 'Deleting account...',
                spinner: 'crescent'
              });
              await loading.present();
              
              try {
                // Call deleteUser method from AuthService
                const result = await this.authService.deleteUser(this.user!.id);
                
                await loading.dismiss();
                
                if (result.success) {
                  // Show success message
                  this.showToast(result.message, 'success');
                  
                  // Navigate to login after a short delay
                  setTimeout(() => {
                    window.location.href = '/login';
                  }, 2000);
                } else {
                  // Show error message
                  this.showToast(result.message, 'danger');
                }
              } catch (error) {
                await loading.dismiss();
                this.showToast('An error occurred while deleting your account', 'danger');
                console.error('Delete account error:', error);
              }
              
              return true; // Always return true when confirmation is correct
            } else {
              this.showToast('Please type DELETE to confirm', 'warning');
              return false; // Return false when confirmation is incorrect
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async logout() {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    const alert = await this.alertController.create({
      header: 'Logout',
      message: 'Are you sure you want to logout?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Logout',
          handler: () => {
            this.showToast('Logged out successfully', 'success');
            this.authService.logout();
          }
        }
      ]
    });
    await alert.present();
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2500,
      position: 'top',
      color: color
    });
    toast.present();
  }
}