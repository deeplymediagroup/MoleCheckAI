// Type definitions for MoleCheck AI Backend

import { Request } from 'express';
import { User } from '@prisma/client';

// Extend Express Request to include authenticated user
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    subscriptionStatus: string;
  };
}

// AI Risk Assessment Result
export interface AIRiskResult {
  riskLevel: 'low' | 'monitor' | 'see_dermatologist';
  title: string;
  message: string;
  abcdeFlags?: {
    asymmetry: boolean;
    border: boolean;
    color: boolean;
    diameter: boolean;
    evolving: boolean;
  };
}

// Storage Service Interface
export interface IStorageService {
  uploadImage(file: Express.Multer.File, folder: string): Promise<string>;
  deleteImage(url: string): Promise<void>;
  getSignedUrl(url: string, expiresIn: number): Promise<string>;
}

// Doctor Report Data
export interface DoctorReportData {
  profileLabel: string;
  generatedAt: string;
  lesions: {
    label: string;
    locationHint: string | null;
    firstSeenDate: string;
    lastPhotoDate: string;
    photoCount: number;
    lastRiskLevel: string | null;
    photos: {
      takenAt: string;
      riskLevel: string | null;
      note: string | null;
      imageUrl: string;
    }[];
  }[];
  disclaimer: string;
}
