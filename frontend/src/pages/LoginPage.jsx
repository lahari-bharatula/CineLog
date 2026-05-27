import { useState } from "react";

import api from "../services/api";

import useAuthStore from "../store/authStore";

function LoginPage() {

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const login = useAuthStore((state) => state.login);

    async function handleLogin(e) {

        e.preventDefault();

        try {

            const response = await api.post("/auth/login", {
                email,
                password
            });

            login(
                response.data.user,
                response.data.token
            );

            alert("Login successful");

        } catch (error) {

            console.log(error);

            alert("Login failed");
        }
    }

    return (

        <div className="min-h-screen flex items-center justify-center text-white">

            <form
                onSubmit={handleLogin}
                className="flex flex-col gap-4 w-80"
            >

                <h1 className="text-3xl font-bold mb-4">
                    Login
                </h1>

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="p-3 rounded bg-zinc-900"
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="p-3 rounded bg-zinc-900"
                />

                <button
                    type="submit"
                    className="bg-green-500 text-black py-3 rounded font-semibold"
                >
                    Login
                </button>

            </form>

        </div>
    );
}

export default LoginPage;