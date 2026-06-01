import { create } from "zustand";

const useAuthStore = create((set) => ({

    user:
        JSON.parse(
            localStorage.getItem("user")
        ) || null,

    token:
        localStorage.getItem("token") || null,

    login: (user, token) => {

    localStorage.setItem(
        "user",
        JSON.stringify(user)
    );

    localStorage.setItem(
        "token",
        token
    );

    set({
        user,
        token
    });
},

    logout: () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        set({
            user: null,
            token: null
        });
    }
}));

export default useAuthStore;