import {createBrowserRouter} from 'react-router-dom'
import WatchListPage from "../pages/WatchListPage";
import ListsPage from "../pages/ListsPage";
import Watched from "../pages/Watched";
import HomePage from "../pages/HomePage";
import MainLayout from "../layouts/MainLayout";
import MoviePage from "../pages/MoviePage";
import ExplorePage from "../pages/ExplorePage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import ProfilePage from "../pages/ProfilePage";
import DiaryPage from "../pages/DiaryPage";
import ListDetailPage from "../pages/ListDetailPage";
import ProtectedRoute from "../components/ProtectedRoute";


const router=createBrowserRouter([
    {
        path:'/',
        element:<MainLayout />,
        children:[
            {
                index:true,
                element:<HomePage />,
            },
            {
                path: "watchlist",
                element: <ProtectedRoute><WatchListPage /></ProtectedRoute>,
            },
            {
                path:'/lists',
                element: <ProtectedRoute><ListsPage /></ProtectedRoute>,
            },
            {
                path:'/watched',
                element: <ProtectedRoute><Watched /></ProtectedRoute>,
            },
            {
                path:"movie/:id",
                element: <MoviePage />,
            },
            {
                path:"/explore",
                element: <ExplorePage />,
            },
            {
                path: "login",
                element: <LoginPage />
            },
            {
                path: "register",
                element: <RegisterPage />
            },
            {
                path: "profile/:username",
                element: <ProfilePage />
            },
            {
                path: "diary",
                element: <ProtectedRoute><DiaryPage /></ProtectedRoute>,
            },
            {
                path: "lists/:listId",
                element: <ProtectedRoute><ListDetailPage /></ProtectedRoute>,
            },
        ],
    },

]);

export default router