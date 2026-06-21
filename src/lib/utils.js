import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

function normalizeApiError(error) {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Something went wrong"
    );
}

export const handleRequest = async (requestCallback) => {
    try {
        const res = await requestCallback();
        return res.data;
    } catch (err) {
        throw new Error(normalizeApiError(err));
    }
}