import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
let documentsCache: any[] | null = null;
let documentCache: Record<number, any> = {};

export const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach the JWT token to every outgoing request, if present
api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token is invalid/expired, clear it and send the user to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export function isLoggedIn() {
  return typeof window !== "undefined" && !!localStorage.getItem("token");
}

export function logout() {
  localStorage.removeItem("token");
  window.location.href = "/login";
}

export async function signup(email: string, password: string) {
  const res = await api.post("/auth/signup", { email, password });
  return res.data;
}

export async function login(email: string, password: string) {
  const res = await api.post("/auth/login", { email, password });
  return res.data;
}

export async function uploadDocument(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await api.post("/documents/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function getDocument(id: number, forceRefresh = false) {
    if (!forceRefresh && documentCache[id]) {
        return documentCache[id];
    }

    const res = await api.get(`/documents/${id}`);
    documentCache[id] = res.data;
    return res.data;
}

export function invalidateDocumentCache(id: number) {
    delete documentCache[id];
}

export function getCachedDocument(id: number) {
  return documentCache[id] ?? null;
}

export async function listDocuments(forceRefresh = false) {
  if (!forceRefresh && documentsCache) {
    return documentsCache;
  }

  const res = await api.get("/documents/");
  documentsCache = res.data;
  return res.data;
}

export function invalidateDocumentsCache() {
  documentsCache = null;
}

export async function getDueCards(documentId: number) {
  const res = await api.get(`/documents/${documentId}/due-cards`);
  return res.data;
}

export async function submitReview(flashcardId: number, result: "easy" | "medium" | "hard") {
  const res = await api.post("/documents/review", { flashcard_id: flashcardId, result });
  return res.data;
}

export async function chatWithDocument(documentId: number, question: string) {
  const res = await api.post(`/documents/${documentId}/chat`, { question });
  return res.data;
}

export async function getChatHistory(documentId: number) {
  const res = await api.get(`/documents/${documentId}/chat/history`);
  return res.data;
}