function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-4 border-b border-zinc-800">
      <h1 className="text-2xl font-bold tracking-wide">
        CineLog
      </h1>

      <div className="flex gap-6 text-sm">
        <button>Films</button>
        <button>Lists</button>
        <button>Members</button>
        <button>Login</button>
      </div>
    </nav>
  );
}

export default Navbar;