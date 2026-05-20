import {createBrowserRouter} from 'react-router-dom'
import FilmsPage from "../pages/FilmsPage";
import ListsPage from "../pages/ListsPage";
import MembersPage from "../pages/MembersPage";
import HomePage from "../pages/HomePage";
import MainLayout from "../layouts/MainLayout";
import MoviePage from "../pages/MoviePage";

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
                path:'/films',
                element:<FilmsPage />,
            },
            {
                path:'/lists',
                element: <ListsPage />,
            },
            {
                path:'/members',
                element:<MembersPage />,
            },
            {
                path:"movie/:id",
                element: <MoviePage />,
            },
        ],
    },   

]);

export default router