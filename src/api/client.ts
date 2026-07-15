import type {
  BookDetailsUpdateDto,
  ResetPasswordDto,
  BorrowingRequest,
  RegisterDto,
  LoginDto,
  SubmitBookRequest,
  ForgotPasswordDto,
  DeactivationRequestDto,
  GrantRequestDto,
  BookRequest,
  BookDeleteReq,
} from "../types";

const BASE_URL = "http://localhost:8080";

let authToken: string | null = localStorage.getItem("booktrack_token");
let username: string | null = localStorage.getItem("booktrack_username");
let userRole: string | null = localStorage.getItem("booktrack_role");

export function getToken() {
  return authToken;
}

export function getUsername() {
  return username;
}

export function getUserRole() {
  return userRole;
}

export function setAuth(token: string, user: string, role: string) {
  authToken = token;
  username = user;
  userRole = role;
  localStorage.setItem("booktrack_token", token);
  localStorage.setItem("booktrack_username", user);
  localStorage.setItem("booktrack_role", role);
}

export function clearAuth() {
  authToken = null;
  username = null;
  userRole = null;
  localStorage.removeItem("booktrack_token");
  localStorage.removeItem("booktrack_username");
  localStorage.removeItem("booktrack_role");
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  return headers;
}

async function handleResponse<T = unknown>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const text = await res.text();
      if (text) message = text;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json() as Promise<T>;
  }
  return (await res.text()) as unknown as T;
}

async function request<T = unknown>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: authHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return handleResponse<T>(res);
}

// Auth
export const api = {
  login: (dto: LoginDto) => request("POST", "/booktrack/login", dto),
  register: (dto: RegisterDto) => request("POST", "/booktrack/register", dto),
  forgotPassword: (dto: ForgotPasswordDto) =>
    request("POST", "/booktrack/forgot-password", dto),
  resetPassword: (dto: ResetPasswordDto) =>
    request("POST", "/booktrack/reset-password", dto),

  // User - Library
  getAllBooks: () => request("GET", "/booktrack/librarybooks"),
  getUserBooks: () => request("GET", "/booktrack/books"),
  requestBook: (dto: BorrowingRequest) => request("POST", "/booktrack/request", dto),
  deleteBookRequest: (dto: BorrowingRequest) =>
    request("DELETE", "/booktrack/request/delete", dto),
  submitBook: (dto: SubmitBookRequest) =>
    request("POST", "/booktrack/admin/getallrequest/acceptrequest/requestsubmitbook/submitbook", dto),
  deleteSubmissionRequest: (dto: SubmitBookRequest) =>
    request("DELETE", "/booktrack/deletesubmissionbook", dto),
  submissionRequestOfBook: (dto: SubmitBookRequest) =>
    request("POST", "/booktrack/getallrequest/acceptrequest/requestsubmitbook", dto),

  // Admin - Books
  addBook: (books: BookRequest[]) =>
    request("POST", "/booktrack/admin/books/add", books),
  getBookDetails: (dto: BorrowingRequest) =>
    request("POST", "/booktrack/admin/books/getBookDetails", dto),
  updateBookDetails: (dto: BookDetailsUpdateDto) =>
    request("PUT", "/booktrack/admin/books/getBookDetails/updateDetails", dto),
  deleteBook: (books: BookDeleteReq[]) =>
    request("DELETE", "/booktrack/admin/books/delete", books),
  dashboard: () => request("GET", "/booktrack/admin/books/dashboard"),
  generateQRCodes: () =>
    request("GET", "/booktrack/admin/books/qrcodegeneration/generate"),

  // Admin - Requests
  getAllRequests: () => request("GET", "/booktrack/admin/getallrequest"),
  acceptRequest: (dto: GrantRequestDto) =>
    request("POST", "/booktrack/admin/getallrequest/acceptrequest", dto),
  getAllSubmitRequests: () =>
    request("GET", "/booktrack/admin/getallsubmitrequests"),
  getHistory: () => request("GET", "/booktrack/admin/gethistoryofuser"),

  // Admin - Users
  makeAdmin: (dto: DeactivationRequestDto) =>
    request("POST", "/booktrack/admin/makeadmin", dto),
  deactivateUser: (dto: DeactivationRequestDto) =>
    request("POST", "/booktrack/admin/deactivate", dto),
};
