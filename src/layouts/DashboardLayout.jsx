import { Outlet } from "react-router-dom";
import Header from "../components/shared/Header";
import Sidebar from "../components/shared/Sidebar";

const DashboardLayout = () => {
    return (
        <div className="flex h-screen">
            <div className="w-[18%]">
                <Sidebar />
            </div>
            <div className="w-[83%] overflow-auto">
                <Header />
                <Outlet />
            </div>
        </div>
    );
}

export default DashboardLayout;