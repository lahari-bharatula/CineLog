import { useState } from "react";
import { Link, useNavigate }  from "react-router-dom";

import api from "../services/api";

import useAuthStore from "../store/authStore";

function LoginPage() {
    const navigate=useNavigate();

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const login = useAuthStore((state) => state.login);

    async function handleLogin(e) {

        e.preventDefault();
        setError(null);
        setLoading(true);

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

        } catch (err) {
            setError(err.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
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

                {error && (
                    <p className="text-red-400 text-sm text-center">{error}</p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="cursor-pointer bg-green-500 text-black py-3 rounded font-semibold disabled:opacity-50"
                >
                    {loading ? "Logging in..." : "Login"}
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

            </form>

        </div>
    );
}

export default LoginPage;