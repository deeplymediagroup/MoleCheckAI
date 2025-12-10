// API Service - Communication with backend

import { API_CONFIG } from '../constants';
import {
  User,
  Profile,
  Lesion,
  LesionPhoto,
  Reminder,
  DoctorReport,
  AIResult,
} from '../types';

class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    this.baseURL = API_CONFIG.baseURL;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: any = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }

    return data.data;
  }

  // Auth
  async register(data: {
    email: string;
    password: string;
    name?: string;
    birthYear?: number;
    isCaregiver?: boolean;
  }): Promise<{ user: User; profile: Profile; token: string }> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: {
    email: string;
    password: string;
  }): Promise<{ user: User; profiles: Profile[]; token: string }> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMe(): Promise<{ user: User; profiles: Profile[] }> {
    return this.request('/auth/me');
  }

  // Profiles
  async getProfiles(): Promise<Profile[]> {
    return this.request('/profiles');
  }

  async createProfile(data: {
    label: string;
    relation: string;
    notes?: string;
  }): Promise<Profile> {
    return this.request('/profiles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProfile(
    id: string,
    data: {
      label?: string;
      relation?: string;
      notes?: string;
    }
  ): Promise<Profile> {
    return this.request(`/profiles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Lesions
  async getLesions(profileId: string): Promise<Lesion[]> {
    return this.request(`/lesions?profileId=${profileId}`);
  }

  async createLesion(data: {
    profileId: string;
    label: string;
    locationHint?: string;
    isSingleMole?: boolean;
  }): Promise<Lesion> {
    return this.request('/lesions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getLesion(id: string): Promise<Lesion> {
    return this.request(`/lesions/${id}`);
  }

  async deleteLesion(id: string): Promise<void> {
    return this.request(`/lesions/${id}`, {
      method: 'DELETE',
    });
  }

  async uploadPhoto(
    lesionId: string,
    imageUri: string,
    note?: string
  ): Promise<{ photo: LesionPhoto; aiResult: AIResult }> {
    // Create form data
    const formData = new FormData();

    const filename = imageUri.split('/').pop() || 'photo.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('image', {
      uri: imageUri,
      name: filename,
      type,
    } as any);

    if (note) {
      formData.append('note', note);
    }

    const headers: any = {};
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseURL}/lesions/${lesionId}/photos`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Upload failed');
    }

    return data.data;
  }

  async getPhotos(lesionId: string): Promise<LesionPhoto[]> {
    return this.request(`/lesions/${lesionId}/photos`);
  }

  async getPhoto(lesionId: string, photoId: string): Promise<LesionPhoto> {
    return this.request(`/lesions/${lesionId}/photos/${photoId}`);
  }

  // Reminders
  async getReminders(profileId?: string): Promise<Reminder[]> {
    const query = profileId ? `?profileId=${profileId}` : '';
    return this.request(`/reminders${query}`);
  }

  async createReminder(data: {
    profileId: string;
    lesionId?: string;
    title: string;
    frequency: string;
    nextAt: string;
  }): Promise<Reminder> {
    return this.request('/reminders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateReminder(
    id: string,
    data: {
      title?: string;
      frequency?: string;
      nextAt?: string;
    }
  ): Promise<Reminder> {
    return this.request(`/reminders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteReminder(id: string): Promise<void> {
    return this.request(`/reminders/${id}`, {
      method: 'DELETE',
    });
  }

  // Reports
  async generateReport(profileId: string): Promise<DoctorReport> {
    return this.request(`/reports/${profileId}`, {
      method: 'POST',
    });
  }

  async getReport(id: string): Promise<DoctorReport> {
    return this.request(`/reports/${id}`);
  }

  async getReports(profileId?: string): Promise<DoctorReport[]> {
    const query = profileId ? `?profileId=${profileId}` : '';
    return this.request(`/reports${query}`);
  }

  // Subscription
  async upgradeSubscription(plan: 'monthly' | 'yearly'): Promise<any> {
    return this.request('/subscription/upgrade', {
      method: 'POST',
      body: JSON.stringify({ plan }),
    });
  }

  async cancelSubscription(): Promise<any> {
    return this.request('/subscription/cancel', {
      method: 'POST',
    });
  }

  async getSubscriptionStatus(): Promise<any> {
    return this.request('/subscription/status');
  }
}

export const api = new ApiService();
