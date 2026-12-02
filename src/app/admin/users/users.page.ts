import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-users',
  templateUrl: './users.page.html',
  styleUrls: ['./users.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    DatePipe
  ]
})
export class UsersPage implements OnInit {
  // State Management
  menuOpen: boolean = false;
  currentPage: string = 'users';

  // Search & Filters
  searchText: string = '';
  filterRole: string = 'All';
  filterStatus: string = 'All';

  // Table Sorting
  sortColumn: string = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Modal State
  showModal: boolean = false;
  editingUser: User | null = null;

  // Form Data
  formData: User = {
    id: 0,
    name: '',
    email: '',
    phone: '',
    role: 'Customer',
    status: 'Active',
    avatar: '',
    joinedDate: '',
    orders: 0,
    rating: 0,
    vip: false,
    password: '' // Added password field
  };

  // Add confirm password for new users
  confirmPassword: string = '';

  // Static Data
  roles: string[] = ['All', 'Admin', 'Staff', 'Customer'];
  statuses: string[] = ['All', 'Active', 'Inactive'];

  // Users array - will be loaded from AuthService
  users: User[] = [];
  
  // Current user from auth service
  currentUser: User | null = null;

  constructor(
    private authService: AuthService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.currentPage = 'users';
    
    // Get current user from auth service
    this.currentUser = this.authService.currentUserValue;
    
    this.loadUsers();
  }

  // Load users from AuthService
  loadUsers() {
    this.users = this.authService.getUsersFromStorage();
  }

  // UI Interactions
  toggleMenu() {
    this.menuOpen = !this.menuOpen;
    
    if (this.menuOpen) {
      document.body.classList.add('sidebar-open');
    } else {
      document.body.classList.remove('sidebar-open');
    }
  }

  // Data Operations
  getFilteredAndSortedUsers(): User[] {
    // 1. Filter
    let filteredUsers = this.users.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(this.searchText.toLowerCase()) ||
                            user.email.toLowerCase().includes(this.searchText.toLowerCase()) ||
                            user.phone.includes(this.searchText);
      const matchesRole = this.filterRole === 'All' || user.role === this.filterRole;
      const matchesStatus = this.filterStatus === 'All' || user.status === this.filterStatus;
      return matchesSearch && matchesRole && matchesStatus;
    });

    // 2. Sort
    return filteredUsers.sort((a: any, b: any) => {
      const valA = a[this.sortColumn];
      const valB = b[this.sortColumn];
      
      if (typeof valA === 'string' && typeof valB === 'string') {
        return this.sortDirection === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      }
      
      if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  onSort(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
  }

  // Modal Operations
  openAddModal() {
    this.editingUser = null;
    this.formData = {
      id: 0,
      name: '',
      email: '',
      phone: '+63 9',
      role: 'Customer',
      status: 'Active',
      avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
      joinedDate: new Date().toISOString().split('T')[0],
      orders: 0,
      rating: 0,
      vip: false,
      password: '' // Reset password
    };
    this.confirmPassword = ''; // Reset confirm password
    this.showModal = true;
  }

  openEditModal(user: User) {
    this.editingUser = user;
    this.formData = { ...user };
    // Don't populate password when editing
    this.formData.password = '';
    this.confirmPassword = '';
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingUser = null;
  }

  async handleSubmit() {
    // Validation
    if (!this.formData.name || !this.formData.email) {
      const toast = await this.toastController.create({
        message: 'Please fill in all required fields',
        duration: 2000,
        color: 'danger',
        position: 'top'
      });
      toast.present();
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.formData.email)) {
      const toast = await this.toastController.create({
        message: 'Please enter a valid email address',
        duration: 2000,
        color: 'danger',
        position: 'top'
      });
      toast.present();
      return;
    }

    // Password validation for new users
    if (!this.editingUser) {
      if (!this.formData.password) {
        const toast = await this.toastController.create({
          message: 'Password is required',
          duration: 2000,
          color: 'danger',
          position: 'top'
        });
        toast.present();
        return;
      }

      if (this.formData.password !== this.confirmPassword) {
        const toast = await this.toastController.create({
          message: 'Passwords do not match',
          duration: 2000,
          color: 'danger',
          position: 'top'
        });
        toast.present();
        return;
      }
    }

    if (this.editingUser) {
      // Update existing user (don't change password unless provided)
      const updateData = { ...this.formData };
      if (!updateData.password) {
        delete updateData.password;
      }
      
      const result = this.authService.saveUser(updateData);
      
      const toast = await this.toastController.create({
        message: result.message,
        duration: 2000,
        color: result.success ? 'success' : 'danger',
        position: 'top'
      });
      toast.present();
    } else {
      // Add new user
      // Generate new ID based on role
      if (this.formData.role === 'Admin') {
        // For admins, use the AuthService method to generate proper ID
        const adminUsers = this.users.filter(u => u.role === 'Admin');
        this.formData.id = adminUsers.length > 0 ? Math.max(...adminUsers.map(u => u.id)) + 1 : 1001;
      } else if (this.formData.role === 'Staff') {
        // For staff, use the AuthService method to generate proper ID
        const staffUsers = this.users.filter(u => u.role === 'Staff');
        this.formData.id = staffUsers.length > 0 ? Math.max(...staffUsers.map(u => u.id)) + 1 : 2001;
      } else {
        // For customers, use the AuthService method to generate proper ID
        const customerUsers = this.users.filter(u => u.role === 'Customer');
        this.formData.id = customerUsers.length > 0 ? Math.max(...customerUsers.map(u => u.id)) + 1 : 1;
      }
      
      const result = this.authService.saveUser(this.formData);
      
      const toast = await this.toastController.create({
        message: result.message,
        duration: 2000,
        color: result.success ? 'success' : 'danger',
        position: 'top'
      });
      toast.present();
    }
    
    // Reload users from storage
    this.loadUsers();
    this.closeModal();
  }

  async deleteUser(user: User) {
    const alert = await this.alertController.create({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete ${user.name}?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            const result = await this.authService.deleteUser(user.id);
            
            const toast = await this.toastController.create({
              message: result.message,
              duration: 2000,
              color: result.success ? 'success' : 'danger',
              position: 'top'
            });
            toast.present();
            
            // Reload users from storage
            this.loadUsers();
          }
        }
      ]
    });

    await alert.present();
  }

  async presentToast(message: string, color: string = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'top'
    });
    toast.present();
  }
  
  // Logout method
  logout() {
    this.authService.logout();
  }
}