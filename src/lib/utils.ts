import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names; of two that clash, the last one wins. */
export const cn = (...classes: ClassValue[]) => twMerge(clsx(classes));
