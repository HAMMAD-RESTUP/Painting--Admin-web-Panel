import {
  Routes,
  Route,
} from "react-router-dom";

import {
  Category,
  Courses,
  Dashboard,
  Login,
  Painting,
} from "../pages";

import DashboardLayout from "../layouts/DashboardLayout";
import { ROUTES } from "./routes.js";

import CourseVideo from "../pages/CourseVideo.jsx";
import CourseVideoForm from "../pages/CourseVideoForm.jsx";
import CourseForm from "../pages/CourseForm.jsx";
import PaintingForm from "../pages/PaintingForm.jsx";

import Orders from "../pages/Orders.jsx";
import OrderDetails from "../pages/OrderDetails.jsx";

import Payments from "../pages/Payments.jsx";
import PaymentDetails from "../pages/PaymentDetails.jsx";

import CourseEnrollments from "../pages/CourseEnrollments.jsx";
import CourseEnrollmentDetails from "../pages/CourseEnrollmentDetails.jsx";

const AppRouter = () => {
  return (
    <Routes>
      {/* Login */}
      <Route
        path={ROUTES.LOGIN}
        element={<Login />}
      />

      {/* Admin Dashboard Layout */}
      <Route element={<DashboardLayout />}>
        {/* Dashboard */}
        <Route
          index
          element={<Dashboard />}
        />

        {/* Categories */}
        <Route
          path={ROUTES.CATEGORIES}
          element={<Category />}
        />

        {/* Paintings */}
        <Route
          path={ROUTES.PAINTINGS}
          element={<Painting />}
        />

        <Route
          path={ROUTES.PAINTING_ADD}
          element={<PaintingForm />}
        />

        <Route
          path={ROUTES.PAINTING_EDIT}
          element={<PaintingForm />}
        />

        {/* Courses */}
        <Route
          path={ROUTES.COURSES}
          element={<Courses />}
        />

        <Route
          path={ROUTES.COURSE_ADD}
          element={<CourseForm />}
        />

        <Route
          path={ROUTES.COURSE_EDIT}
          element={<CourseForm />}
        />

        {/* Course Videos */}
        <Route
          path={ROUTES.COURSELECTURES}
          element={<CourseVideo />}
        />

        <Route
          path={ROUTES.COURSEVIDEO_ADD}
          element={<CourseVideoForm />}
        />

        <Route
          path={ROUTES.COURSEVIDEO_EDIT}
          element={<CourseVideoForm />}
        />

        {/* Orders */}
        <Route
          path={ROUTES.ORDERS}
          element={<Orders />}
        />

        <Route
          path={ROUTES.ORDER_DETAILS}
          element={<OrderDetails />}
        />

        {/* Payments */}
        <Route
          path={ROUTES.PAYMENTS}
          element={<Payments />}
        />

        <Route
          path={ROUTES.PAYMENT_DETAILS}
          element={<PaymentDetails />}
        />

        {/* Course Enrollments */}
        <Route
          path={ROUTES.COURSE_ENROLLMENTS}
          element={<CourseEnrollments />}
        />

        <Route
          path={ROUTES.COURSE_ENROLLMENT_DETAILS}
          element={<CourseEnrollmentDetails />}
        />
      </Route>
    </Routes>
  );
};

export default AppRouter;