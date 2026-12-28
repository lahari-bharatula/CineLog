import { Link } from "react-router-dom";
import useAuthStore from "../store/authStore";

function HeroSection() {
    const user = useAuthStore((state) => state.user);
    return (
        <section className="flex flex-col items-center justify-center text-center py-16 sm:py-24 md:py-32 px-4 sm:px-6">
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold max-w-4xl leading-tight">
                Track films you've watched. Save those you want to see. Tell your friends what's good.
            </h1>
            <p className="text-zinc-400 mt-4 sm:mt-6 text-base sm:text-lg max-w-2xl">
                A social platform for movie lovers inspired by Letterboxd.
            </p>
            {!user && (
                <Link to="/register" className="mt-8 sm:mt-10 bg-green-500 hover:bg-green-400 transition px-6 py-3 rounded-full text-black font-semibold">
                    Get Started
                </Link>
            )}
        </section>
    );
}

export default HeroSection;
