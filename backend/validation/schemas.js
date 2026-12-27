import { z } from "zod";

export const registerSchema = z.object({
    email: z.string().email("Invalid email format"),
    username: z.string()
        .min(3, "Username must be at least 3 characters")
        .max(30, "Username must be at most 30 characters")
        .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
    password: z.string()
        .min(6, "Password must be at least 6 characters")
        .max(128, "Password must be at most 128 characters")
});

export const loginSchema = z.object({
    email: z.string().email("Invalid email format"),
    password: z.string().min(1, "Password is required")
});

export const movieActionSchema = z.object({
    movieId: z.number().int().positive("movieId must be a positive integer"),
    title: z.string().min(1, "Title is required"),
    poster: z.string().nullable().optional()
});

export const movieIdParamSchema = z.object({
    movieId: z.string().regex(/^\d+$/, "movieId must be a number").transform(Number)
});

const VALID_RATINGS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

export const ratingSchema = z.object({
    rating: z.number()
        .min(0.5, "Rating must be at least 0.5")
        .max(5, "Rating must be at most 5.0")
        .refine(
            (val) => VALID_RATINGS.includes(val),
            "Rating must be in increments of 0.5"
        )
        .nullable()
});

export const watchedDateSchema = z.object({
    watchedAt: z.string()
        .refine((val) => !isNaN(Date.parse(val)), "Invalid date format")
        .refine((val) => {
            const d = new Date(val);
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(23, 59, 59, 999);
            return d <= tomorrow;
        }, "Watched date cannot be in the future")
});

export const reviewSchema = z.object({
    review: z.string()
        .transform((val) => val.trim())
        .pipe(z.string().min(1, "Review cannot be empty").max(2000, "Review must be at most 2,000 characters"))
});

export const profileUpdateSchema = z.object({
    bio: z.string().max(500, "Bio must be at most 500 characters").nullable()
});

export const favoritesSchema = z.object({
    favorites: z.array(z.object({
        movieId: z.number().int().positive(),
        title: z.string().min(1),
        poster: z.string().nullable().optional()
    })).max(4, "You can have at most 4 favorite movies")
});

export const createListSchema = z.object({
    name: z.string().min(1, "Name is required").max(100, "Name must be at most 100 characters"),
    description: z.string().max(500, "Description must be at most 500 characters").optional().nullable()
});

export const updateListSchema = z.object({
    name: z.string().min(1, "Name is required").max(100, "Name must be at most 100 characters").optional(),
    description: z.string().max(500, "Description must be at most 500 characters").optional().nullable()
});

export const listIdParamSchema = z.object({
    listId: z.string().min(1, "listId is required")
});

export const addListMovieSchema = z.object({
    movieId: z.number().int().positive("movieId must be a positive integer")
});

export const reorderListSchema = z.object({
    movieIds: z.array(z.number().int().positive()).min(1, "At least one movieId required")
});
