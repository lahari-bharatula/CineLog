import { Link, useLocation} from "react-router-dom";
import { FiSearch } from "react-icons/fi";

function Navbar() {
  const location=useLocation();
  if (
      location.pathname === "/login" ||
      location.pathname === "/register"
  ) {
      return null;
  }
  return (
    <nav className="flex items-center justify-between px-8 py-4 border-b border-zinc-800">

      {/* Logo */}
      <Link to="/">
        <h1 className="
          text-2xl
          font-bold
          tracking-wide
          hover:text-green-400
          transition
          duration-300
        ">
          CineLog
        </h1>
      </Link>

      {/* Center Explore */}
      <Link
        to="/explore"
        className="
          flex items-center gap-2
          text-lg font-semibold
          hover:text-green-400
          transition
          duration-300
        "
      >
        <FiSearch className="text-xl" />
        Explore
      </Link>

      {/* Right Links */}
      <div className="flex items-center gap-6 text-sm">

        <Link
          to="/watchlist"
          className="
            hover:text-green-400
            transition
            duration-300
          "
        >
          Watchlist
        </Link>

        <Link
          to="/lists"
          className="
            hover:text-green-400
            transition
            duration-300
          "
        >
          Lists
        </Link>

        <Link
          to="/watched"
          className="
            hover:text-green-400
            transition
            duration-300
          "
        >
          Watched
        </Link>

        <Link to ="/login"
          className="
            border border-zinc-700
            px-4 py-2
            rounded-full
            hover:bg-green-400
            hover:text-black
            transition
            duration-300
          "
        >
          Login
        </Link>

      </div>
    </nav>
  );
}

export default Navbar;