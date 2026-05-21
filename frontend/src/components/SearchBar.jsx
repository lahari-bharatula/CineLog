function SearchBar({ value, onChange }) {

    return (
        <div className="mb-12">

            <input
                type="text"
                placeholder="Search movies..."
                value={value}
                onChange={onChange}
                className="
                    w-full
                    bg-zinc-900
                    border border-zinc-800
                    rounded-xl
                    px-5 py-4
                    text-white
                    outline-none
                    focus:border-green-500
                "
            />

        </div>
    );
}

export default SearchBar;