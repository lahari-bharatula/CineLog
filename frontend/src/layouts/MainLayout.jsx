import { useEffect } from "react";
import Navbar from "../components/Navbar";
import { Outlet } from "react-router-dom";
import useAuthStore from "../store/authStore";
import useMovieStatusStore from "../store/movieStatusStore";

function MainLayout() {
    const user = useAuthStore((s) => s.user);
    const fetchStatuses = useMovieStatusStore((s) => s.fetchStatuses);
    const clearStatuses = useMovieStatusStore((s) => s.clear);
    const loaded = useMovieStatusStore((s) => s.loaded);

    useEffect(() => {
        if (user && !loaded) {
            fetchStatuses();
        }
        if (!user) {
            clearStatuses();
        }
    }, [user, loaded, fetchStatuses, clearStatuses]);

    return (
        <div className="bg-black min-h-screen text-white">
            <Navbar />
            <main>
                <Outlet />
            </main>
        </div>
    );
}
export default MainLayout;
