import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiSearch, FiMenu, FiX } from "react-icons/fi";
import useAuthStore from "../store/authStore";

function Navbar() {
    const location = useLocation();
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    if (location.pathname === "/login" || location.pathname === "/register") {
        return null;
    }

    function handleLogout() {
        logout();
        setMenuOpen(false);
        navigate("/");
    }

    function closeMenu() {
        setMenuOpen(false);
    }

    const navLinks = (
        <>
            <Link to="/explore" onClick={closeMenu} className="flex items-center gap-1.5 hover:text-green-400 transition duration-300">
                <FiSearch className="text-lg" />
                Explore
            </Link>
            <Link to="/watchlist" onClick={closeMenu} className="hover:text-green-400 transition duration-300">Watchlist</Link>
            <Link to="/lists" onClick={closeMenu} className="hover:text-green-400 transition duration-300">Lists</Link>
            <Link to="/watched" onClick={closeMenu} className="hover:text-green-400 transition duration-300">Watched</Link>
            <Link to="/diary" onClick={closeMenu} className="hover:text-green-400 transition duration-300">Diary</Link>
            {user && (
                <Link to={`/profile/${user.username}`} onClick={closeMenu} className="text-zinc-400 hover:text-green-400 transition duration-300">
                    {user.username}
                </Link>
            )}
        </>
    );

    return (
        <nav className="border-b border-zinc-800">
            <div className="flex items-center justify-between px-4 sm:px-8 py-4">
                <Link to="/">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-wide hover:text-green-400 transition duration-300">
                        CineLog
                    </h1>
                </Link>

                {/* Desktop nav */}
                <div className="hidden md:flex items-center gap-6 text-sm">
                    {navLinks}
                    {user ? (
                        <button
                            onClick={handleLogout}
                            className="border border-zinc-700 px-4 py-2 rounded-full hover:bg-red-500 hover:text-white transition"
                        >
                            Logout
                        </button>
                    ) : (
                        <Link to="/login" className="border border-zinc-700 px-4 py-2 rounded-full hover:bg-green-400 hover:text-black transition">
                            Login
                        </Link>
                    )}
                </div>

                {/* Mobile hamburger */}
                <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 -mr-2 text-xl" aria-label="Toggle menu">
                    {menuOpen ? <FiX /> : <FiMenu />}
                </button>
            </div>

            {/* Mobile menu */}
            {menuOpen && (
                <div className="md:hidden border-t border-zinc-800 px-4 py-4 flex flex-col gap-4 text-sm bg-black">
                    {navLinks}
                    {user ? (
                        <button
                            onClick={handleLogout}
                            className="w-full text-left border border-zinc-700 px-4 py-2 rounded-full hover:bg-red-500 hover:text-white transition"
                        >
                            Logout
                        </button>
                    ) : (
                        <Link to="/login" onClick={closeMenu} className="border border-zinc-700 px-4 py-2 rounded-full text-center hover:bg-green-400 hover:text-black transition">
                            Login
                        </Link>
                    )}
                </div>
            )}
        </nav>
    );
}

export default Navbar;
