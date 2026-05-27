import {createBrowserRouter} from 'react-router-dom'
import WatchListPage from "../pages/WatchListPage";
import ListsPage from "../pages/ListsPage";
import Watched from "../pages/Watched";
import HomePage from "../pages/HomePage";
import MainLayout from "../layouts/MainLayout";
import MoviePage from "../pages/MoviePage";
import ExplorePage from "../pages/ExplorePage";
import LoginPage from "../pages/LoginPage";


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
                element: <WatchListPage />,
            },
            {
                path:'/lists',
                element: <ListsPage />,
            },
            {
                path:'/watched',
                element:<Watched />,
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
            
        ],
    },   

]);

export default router