import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Layers,
  Palette,
  BookOpen,
  Video,
  ShoppingBag,
  CreditCard,
  GraduationCap,
  Users,
  Settings,
} from "lucide-react";

import { ROUTES } from "../../config/routes.js";

export default function Sidebar() {
  const mainMenuItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      link: ROUTES.HOME,
    },
    {
      name: "Categories",
      icon: Layers,
      link: ROUTES.CATEGORIES,
    },
    {
      name: "Paintings",
      icon: Palette,
      link: ROUTES.PAINTINGS,
    },
    {
      name: "Courses",
      icon: BookOpen,
      link: ROUTES.COURSES,
    },
    {
      name: "Course Videos",
      icon: Video,
      link: ROUTES.COURSELECTURES,
    },
  ];

  const managementItems = [
    {
      name: "Orders",
      icon: ShoppingBag,
      link: ROUTES.ORDERS,
    },
    {
      name: "Payments",
      icon: CreditCard,
      link: ROUTES.PAYMENTS,
    },
    {
      name: "Course Enrollments",
      icon: GraduationCap,
      link: ROUTES.COURSE_ENROLLMENTS,
    },
  ];

  const disabledItems = [
    {
      name: "Users",
      icon: Users,
      link: "/users",
    },
    {
      name: "Settings",
      icon: Settings,
      link: "/settings",
    },
  ];

  const renderMenuItem = (item) => {
    const Icon = item.icon;

    return (
      <NavLink
        key={item.name}
        to={item.link}
        end={item.link === ROUTES.HOME}
        className={({ isActive }) =>
          [
            "group relative flex min-h-[46px] items-center gap-3",
            "rounded-xl px-3.5 py-2.5",
            "text-[14px] font-medium",
            "transition-all duration-200",

            isActive
              ? "bg-[#f1edff] text-[#5b4bff]"
              : "text-slate-600 hover:bg-slate-50 hover:text-[#5b4bff]",
          ].join(" ")
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5b4bff]" />
            )}

            <Icon
              className={[
                "h-[19px] w-[19px] flex-shrink-0 transition-colors",

                isActive
                  ? "text-[#5b4bff]"
                  : "text-slate-400 group-hover:text-[#5b4bff]",
              ].join(" ")}
            />

            <span className="min-w-0 flex-1 truncate">
              {item.name}
            </span>
          </>
        )}
      </NavLink>
    );
  };

  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-100 bg-white">
      {/* Brand */}
      <div className="flex h-[84px] flex-shrink-0 items-center border-b border-slate-100 px-5">
        <div>
          <h1 className="text-[19px] font-bold tracking-tight text-slate-900">
            Rakhshinda
          </h1>

          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5b4bff]">
            Admin Panel
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {/* Main Menu */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Main Menu
          </p>

          <div className="space-y-1">
            {mainMenuItems.map(renderMenuItem)}
          </div>
        </div>

        {/* Management */}
        <div className="mt-6">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Management
          </p>

          <div className="space-y-1">
            {managementItems.map(renderMenuItem)}
          </div>
        </div>

        {/* Other */}
        <div className="mt-6">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Other
          </p>

          <div className="space-y-1">
            {disabledItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.name}
                  title="Coming soon"
                  className="flex min-h-[46px] cursor-not-allowed items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-slate-300"
                >
                  <Icon className="h-[19px] w-[19px] flex-shrink-0 text-slate-300" />

                  <span className="min-w-0 flex-1 truncate">
                    {item.name}
                  </span>

                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-400">
                    Soon
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </nav>

  
    </aside>
  );
}