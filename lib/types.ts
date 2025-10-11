import type { ObjectId } from "mongodb";

export interface Link {
  _id?: ObjectId;
  url: string;
  title: string;
  description?: string;
  favicon?: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
  tags?: string[];
  collectionId?: ObjectId | string;
  isPinned?: boolean;
  clickCount?: number;
  lastClickedAt?: Date;
}

export interface LinkPreview {
  title: string;
  description?: string;
  image?: string;
  favicon?: string;
  url: string;
}

// Added Collection interface
export interface Collection {
  _id?: ObjectId;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  isPublic?: boolean;
  shareId?: string;
  createdAt: Date;
  updatedAt: Date;
  linkCount?: number;
}

export interface Admin {
  _id?: ObjectId;
  username: string;
  password: string;
  timestamp: Date;
  lastLoginTimestamp?: Date;
  currentLoginLocation?: string;
  avatarPicture?: string;
}

export interface JWTPayload {
  adminId: string;
  username: string;
  iat?: number;
  exp?: number;
}
