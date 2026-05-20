import Navbar from "../components/Navbar";
import { Outlet } from "react-router-dom";

function MainLayout() {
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