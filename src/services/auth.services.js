import api from "../lib/api";
import { handleRequest } from "../lib/utils";
import { API_ENDPOINTS } from "../constants/endpoints";

const AUTH_ENDPOINTS = API_ENDPOINTS.AUTH;

export const login = (payload) => handleRequest(() => api.post(AUTH_ENDPOINTS.LOGIN, payload));

export const getMe = () => handleRequest(() => api.get(AUTH_ENDPOINTS.GETME));

export const logout = () => handleRequest(() => api.post(AUTH_ENDPOINTS.LOGOUT));