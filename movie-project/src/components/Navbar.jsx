import {Link} from 'react-router-dom';

function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-4 border-b border-zinc-800">
      <Link to="/">
      <h1 className="text-2xl font-bold tracking-wide">
        CineLog
      </h1>
      </Link>

      <div className="flex gap-6 text-sm">
        <Link to="/films">Films</Link>
        <Link to="/lists">Lists</Link>
        <Link to ="/members">Members</Link>
        <button>Login</button>
      </div>
    </nav>
  );
}

export default Navbar;