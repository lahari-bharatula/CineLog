import {createBrowserRouter} from 'react-router-dom'
import App from "../App";
import FilmsPage from "../pages/FilmsPage";
import ListsPage from "../pages/ListsPage";
import MembersPage from "../pages/MembersPage";

const router=createBrowserRouter([
    {
        path:'/',
        element:<App />,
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

]);

export default router