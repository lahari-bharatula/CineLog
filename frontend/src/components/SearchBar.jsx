function SearchBar({ value, onChange }) {
    return (
        <div className="mb-8 sm:mb-12">
            <input
                type="text"
                placeholder="Search movies..."
                value={value}
                onChange={onChange}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 sm:px-5 sm:py-4 text-white outline-none focus:border-green-500 text-sm sm:text-base"
            />
        </div>
    );
}

export default SearchBar;
