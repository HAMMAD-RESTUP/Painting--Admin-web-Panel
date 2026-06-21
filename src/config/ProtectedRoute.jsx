import {
  useEffect,
  useState,
} from "react";

import {
  Navigate,
  Outlet,
} from "react-router-dom";

import api from "../lib/api";

import { ROUTES } from "./routes.js";



const ProtectedRoute = () => {
  const [status, setStatus] =
    useState("loading");

  useEffect(() => {
    let mounted = true;

    const checkAdmin = async () => {
      try {
        await api.get(
          "/auth/me"
        );

        if (mounted) {
          setStatus("authenticated");
        }
      } catch (error) {
        if (mounted) {
          setStatus("unauthenticated");
        }
      }
    };

    checkAdmin();

    return () => {
      mounted = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (
    status === "unauthenticated"
  ) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;