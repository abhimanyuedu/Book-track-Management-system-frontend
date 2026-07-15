export type BookStatus =
  | "AVAILABLE"
  | "PENDING"
  | "BORROWED"
  | "APPROVED"
  | "LOST"
  | "MAINTENANCE";

export interface BookDetailsUpdateDto {
  title?: string;
  author?: string;
  isbn?: string;
  publisher?: string;
  price?: number;
  category?: string;
  quantity?: number;
  description?: string;
  copyId?: string;
  status?: BookStatus;
  shelfLocation?: string;
}

export interface ResetPasswordDto {
  token: string;
  newPassword: string;
}

export interface BorrowingRequest {
  bookId: string;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
}

export interface LoginDto {
  username: string;
  password: string;
}

export interface SubmitBookRequest {
  copyId: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface DeactivationRequestDto {
  email: string;
}

export interface GrantRequestDto {
  copyId: string;
}

export interface BookRequest {
  title: string;
  author: string;
  price: number;
  isbn: string;
  publisher: string;
  category: string;
  quantity: number;
  shelfLocation: string;
}

export interface BookDeleteReq {
  title: string;
  author: string;
  isbn: string;
}

export interface Book {
  bookId?: string;
  title: string;
  author: string;
  isbn?: string;
  publisher?: string;
  price?: number;
  category?: string;
  quantity?: number;
  description?: string;
  copyId?: string;
  status?: BookStatus;
  shelfLocation?: string;
}

export interface BookCopy {
  copyId: string;
  status: BookStatus;
  title?: string;
  author?: string;
  isbn?: string;
  publisher?: string;
  price?: number;
  category?: string;
  quantity?: number;
  description?: string;
  shelfLocation?: string;
}

export interface RequestRecord {
  requestId?: string;
  bookId?: string;
  copyId?: string;
  username?: string;
  email?: string;
  title?: string;
  author?: string;
  status?: string;
  requestDate?: string;
  dueDate?: string;
  returnDate?: string;
}

export interface SubmitBookRecord {
  copyId?: string;
  username?: string;
  email?: string;
  title?: string;
  author?: string;
  status?: string;
  requestDate?: string;
}

export interface HistoryRecord {
  username?: string;
  email?: string;
  title?: string;
  author?: string;
  copyId?: string;
  status?: string;
  requestDate?: string;
  dueDate?: string;
  returnDate?: string;
}

export interface User {
  username: string;
  email: string;
  role?: string;
}
