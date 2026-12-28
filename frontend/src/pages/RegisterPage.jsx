import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import api from "../services/api";

function RegisterPage() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    async function handleRegister(e) {

        e.preventDefault();
        setError(null);
        setLoading(true);

        try {

            await api.post("/auth/register", {
                email,
                username,
                password
            });

            navigate("/login");

        } catch (err) {
            setError(err.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    }

    return (

        <div className="min-h-screen flex items-center justify-center text-white">

            <form
                onSubmit={handleRegister}
                className="flex flex-col gap-4 w-80"
            >

                <h1 className="text-3xl font-bold mb-4">
                    Create Account
                </h1>

                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) =>
                        setUsername(e.target.value)
                    }
                    className="p-3 rounded bg-zinc-900"
                />

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) =>
                        setEmail(e.target.value)
                    }
                    className="p-3 rounded bg-zinc-900"
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) =>
                        setPassword(e.target.value)
                    }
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
                    {loading ? "Creating account..." : "Register"}
                </button>

                <p className="text-sm text-center">

                    Already have an account?

                    <Link
                        to="/login"
                        className="ml-1 text-green-400"
                    >
                        Login
                    </Link>

                </p>

            </form>

        </div>
    );
}

export default RegisterPage;