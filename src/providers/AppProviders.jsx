import { BrowserRouter } from "react-router-dom";
import QueryProvider from "./TanstackProvider";
// import { Provider } from "react-redux";
// import store from "../store/store";

const AppProviders = ({ children }) => (
    <BrowserRouter>
        {/* <Provider store={store}> */}
        <QueryProvider>
            {children}
        </QueryProvider>
        {/* </Provider> */}
    </BrowserRouter>
)

export default AppProviders;