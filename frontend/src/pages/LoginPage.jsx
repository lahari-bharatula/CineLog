import { useState } from "react";
import { Link, useNavigate }  from "react-router-dom";

import api from "../services/api";

import useAuthStore from "../store/authStore";

function LoginPage() {
    const navigate=useNavigate();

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

            navigate("/");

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
                    className="cursor-pointer bg-green-500 text-black py-3 rounded font-semibold"
                >
                    Login
                </button>
                <p className="text-sm text-center">

                    Don't have an account?

                    <Link
                        to="/register"
                        className="ml-1 text-green-400"
                    >
                        Register
                    </Link>

                </p>
                <p>forgot password?</p>

            </form>

        </div>
    );
}

export default LoginPage;