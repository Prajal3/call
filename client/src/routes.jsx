import {createBrowserRouter} from "react-router"
import App from "./App"
import Landing from "./pages/Landing"
import Room from "./pages/Room"

const router = createBrowserRouter(
    [
        {
            path: "/",
            element: <App/>,
            children:[
                {
                    index: true,
                    element: <Landing/>
                },
                {
                    path: "/room/:id",
                    element:<Room/>
                }
            ]
        }
    ]
)

export default router