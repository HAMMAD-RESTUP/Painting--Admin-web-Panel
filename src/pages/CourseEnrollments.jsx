import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import { useNavigate } from "react-router-dom";

import {
  BookCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  Filter,
  GraduationCap,
  Image as ImageIcon,
  RefreshCw,
  Search,
  UserCheck,
  UserX,
  X,
} from "lucide-react";

import {
  fetchCourseEnrollments,
  fetchCourseEnrollmentSummary,
} from "../api/courseEnrollment.api.js";

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const formatDate = (date) => {
  if (!date) {
    return "—";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
};

const formatStatus = (status) => {
  if (!status) {
    return "Unknown";
  }

  return String(status)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
};

const getStatusClass = (status) => {
  const normalizedStatus = String(
    status || ""
  ).toLowerCase();

  const classes = {
    active:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    completed:
      "border-blue-200 bg-blue-50 text-blue-700",

    inactive:
      "border-slate-200 bg-slate-100 text-slate-600",

    cancelled:
      "border-red-200 bg-red-50 text-red-700",

    expired:
      "border-amber-200 bg-amber-50 text-amber-700",

    suspended:
      "border-red-200 bg-red-50 text-red-700",

    pending:
      "border-amber-200 bg-amber-50 text-amber-700",

    pending_payment:
      "border-amber-200 bg-amber-50 text-amber-700",

    under_review:
      "border-orange-200 bg-orange-50 text-orange-700",

    paid:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    failed:
      "border-red-200 bg-red-50 text-red-700",

    rejected:
      "border-red-200 bg-red-50 text-red-700",
  };

  return (
    classes[normalizedStatus] ||
    "border-slate-200 bg-slate-100 text-slate-600"
  );
};

const getCourseImage = (enrollment) => {
  return (
    enrollment?.course?.thumbnail?.url ||
    enrollment?.course?.image?.url ||
    enrollment?.courseImage?.url ||
    ""
  );
};

const getProgress = (enrollment) => {
  const progress =
    enrollment?.progressPercentage ??
    enrollment?.completionPercentage ??
    enrollment?.progress ??
    0;

  const parsedProgress = Number(progress);

  if (!Number.isFinite(parsedProgress)) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(0, Math.round(parsedProgress))
  );
};

const getInitials = (name = "") => {
  const initials = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return initials || "ST";
};

/*
|--------------------------------------------------------------------------
| Course Enrollments
|--------------------------------------------------------------------------
*/

export default function CourseEnrollments() {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);

  const [searchInput, setSearchInput] =
    useState("");

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");

  const limit = 10;

  /*
  |--------------------------------------------------------------------------
  | Summary Query
  |--------------------------------------------------------------------------
  */

  const {
    data: summaryResponse,
    isLoading: isSummaryLoading,
    isFetching: isSummaryFetching,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: [
      "admin-course-enrollment-summary",
    ],

    queryFn: fetchCourseEnrollmentSummary,
  });

  /*
  |--------------------------------------------------------------------------
  | Enrollment Query
  |--------------------------------------------------------------------------
  */

  const {
    data: enrollmentsResponse,
    isLoading: isEnrollmentsLoading,
    isFetching,
    isError,
    error,
    refetch: refetchEnrollments,
  } = useQuery({
    queryKey: [
      "admin-course-enrollments",
      page,
      limit,
      search,
      status,
    ],

    queryFn: () =>
      fetchCourseEnrollments({
        page,
        limit,
        search,
        status,
      }),
  });

  /*
  |--------------------------------------------------------------------------
  | Response Data
  |--------------------------------------------------------------------------
  */

  const summary =
    summaryResponse?.data?.summary ||
    summaryResponse?.summary ||
    {};

  const statusCounts =
    summary.statusCounts || {};

  const enrollments =
    enrollmentsResponse?.data?.enrollments ||
    enrollmentsResponse?.enrollments ||
    [];

  const pagination =
    enrollmentsResponse?.data?.pagination ||
    enrollmentsResponse?.pagination ||
    {};

  const totalEnrollments =
    Number(summary.totalEnrollments) ||
    Number(pagination.totalEnrollments) ||
    Number(pagination.total) ||
    enrollments.length;

  const activeEnrollments =
    Number(summary.activeEnrollments) ||
    Number(statusCounts.active) ||
    0;

  const completedEnrollments =
    Number(summary.completedEnrollments) ||
    Number(statusCounts.completed) ||
    0;

  const inactiveEnrollments =
    Number(summary.inactiveEnrollments) ||
    Number(statusCounts.inactive) ||
    Number(statusCounts.cancelled) ||
    0;

  const currentPage =
    Number(pagination.currentPage) ||
    Number(pagination.page) ||
    page;

  const totalPages =
    Number(pagination.totalPages) || 1;

  const hasPreviousPage =
    pagination.hasPreviousPage ??
    currentPage > 1;

  const hasNextPage =
    pagination.hasNextPage ??
    currentPage < totalPages;

  const hasActiveFilters =
    Boolean(search) || Boolean(status);

  /*
  |--------------------------------------------------------------------------
  | Actions
  |--------------------------------------------------------------------------
  */

  const handleSearch = (event) => {
    event.preventDefault();

    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setPage(1);
  };

  const handleRefresh = () => {
    refetchSummary();
    refetchEnrollments();
  };

  /*
  |--------------------------------------------------------------------------
  | Summary Cards
  |--------------------------------------------------------------------------
  */

  const stats = [
    {
      title: "Total Enrollments",
      value: totalEnrollments,
      subtitle: "All purchased courses",
      icon: GraduationCap,
      iconBackground: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Active Students",
      value: activeEnrollments,
      subtitle: "Currently learning",
      icon: UserCheck,
      iconBackground: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Completed",
      value: completedEnrollments,
      subtitle: "Courses completed",
      icon: BookCheck,
      iconBackground: "bg-violet-50",
      iconColor: "text-violet-600",
    },
    {
      title: "Inactive",
      value: inactiveEnrollments,
      subtitle: "Inactive or cancelled",
      icon: UserX,
      iconBackground: "bg-red-50",
      iconColor: "text-red-500",
    },
  ];

  return (
    <div className="min-h-full bg-[#f7f8fc]">
      <main className="px-5 py-6 sm:px-6 lg:px-7">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight text-[#101828]">
              Course Enrollments
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View students, course access and learning
              progress.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={
              isFetching || isSummaryFetching
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                isFetching || isSummaryFetching
                  ? "animate-spin"
                  : ""
              }`}
            />

            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="min-h-[132px] rounded-xl border border-[#e7eaf0] bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <p className="mt-2 text-[24px] font-bold tracking-tight text-[#101828]">
                      {isSummaryLoading
                        ? "..."
                        : stat.value}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {stat.subtitle}
                    </p>
                  </div>

                  <div
                    className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${stat.iconBackground}`}
                  >
                    <Icon
                      className={`h-5 w-5 ${stat.iconColor}`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <section className="mb-5 overflow-hidden rounded-xl border border-[#e7eaf0] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                <Filter className="h-4 w-4 text-blue-600" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#101828]">
                  Filter Enrollments
                </h2>

                <p className="mt-0.5 text-xs text-slate-400">
                  Search students, emails and courses.
                </p>
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-500 transition hover:text-red-600"
              >
                <X className="h-3.5 w-3.5" />

                Clear Filters
              </button>
            )}
          </div>

          <form
            onSubmit={handleSearch}
            className="p-4 sm:p-5"
          >
            <div className="grid gap-3 md:grid-cols-[minmax(260px,1fr)_200px_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) =>
                    setSearchInput(
                      event.target.value
                    )
                  }
                  placeholder="Search student, email or course..."
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">
                  All Statuses
                </option>

                <option value="active">
                  Active
                </option>

                <option value="completed">
                  Completed
                </option>

                <option value="inactive">
                  Inactive
                </option>

                <option value="cancelled">
                  Cancelled
                </option>

                <option value="expired">
                  Expired
                </option>

                <option value="suspended">
                  Suspended
                </option>
              </select>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <Search className="h-4 w-4" />

                  Search
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!hasActiveFilters}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Reset
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Enrollments Table */}
        <section className="overflow-hidden rounded-xl border border-[#e7eaf0] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-[#101828]">
                Enrollment List
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {totalEnrollments} total enrollments found
              </p>
            </div>

            {isFetching &&
              !isEnrollmentsLoading && (
                <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-600">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />

                  Updating enrollments...
                </div>
              )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1150px]">
              <thead className="bg-slate-50/80">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">
                    Student
                  </th>

                  <th className="px-5 py-3.5">
                    Course
                  </th>

                  <th className="px-5 py-3.5">
                    Status
                  </th>

                  <th className="px-5 py-3.5">
                    Progress
                  </th>

                  <th className="px-5 py-3.5">
                    Enrolled Date
                  </th>

                  <th className="px-5 py-3.5">
                    Payment
                  </th>

                  <th className="px-5 py-3.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {isEnrollmentsLoading ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-5 py-20 text-center"
                    >
                      <RefreshCw className="mx-auto h-7 w-7 animate-spin text-blue-500" />

                      <p className="mt-3 text-sm font-medium text-slate-600">
                        Loading enrollments...
                      </p>
                    </td>
                  </tr>
                ) : isError ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-5 py-20 text-center"
                    >
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
                        <CircleAlert className="h-6 w-6 text-red-500" />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-red-600">
                        Unable to load enrollments
                      </p>

                      <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                        {error?.response?.data
                          ?.message ||
                          error?.message ||
                          "Something went wrong while loading enrollments."}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          refetchEnrollments()
                        }
                        className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />

                        Try Again
                      </button>
                    </td>
                  </tr>
                ) : !enrollments.length ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-5 py-20 text-center"
                    >
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                        <GraduationCap className="h-7 w-7 text-blue-400" />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-slate-700">
                        No enrollments found
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Paid course enrollments will appear
                        here.
                      </p>

                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="mt-4 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
                        >
                          Clear all filters
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  enrollments.map((enrollment) => {
                    const progress =
                      getProgress(enrollment);

                    const courseImage =
                      getCourseImage(enrollment);

                    const studentName =
                      enrollment.user?.fullName ||
                      enrollment.student?.fullName ||
                      "Unknown Student";

                    const studentEmail =
                      enrollment.user?.email ||
                      enrollment.student?.email ||
                      "—";

                    const courseTitle =
                      enrollment.course?.title ||
                      "Unknown Course";

                    const paymentMethod =
                      enrollment.purchase
                        ?.paymentMethod ||
                      enrollment.paymentMethod ||
                      "—";

                    const paymentStatus =
                      enrollment.purchase
                        ?.paymentStatus ||
                      enrollment.paymentStatus ||
                      "paid";

                    return (
                      <tr
                        key={enrollment._id}
                        className="transition hover:bg-slate-50/70"
                      >
                        {/* Student */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                              {getInitials(studentName)}
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-[180px] truncate text-sm font-semibold text-[#101828]">
                                {studentName}
                              </p>

                              <p className="mt-1 max-w-[210px] truncate text-xs text-slate-400">
                                {studentEmail}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Course */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                              {courseImage ? (
                                <img
                                  src={courseImage}
                                  alt={courseTitle}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">
                                  <ImageIcon className="h-5 w-5 text-slate-300" />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-[240px] truncate text-sm font-semibold text-slate-700">
                                {courseTitle}
                              </p>

                              <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                                <BookOpen className="h-3.5 w-3.5" />

                                Course Access
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClass(
                              enrollment.status
                            )}`}
                          >
                            {formatStatus(
                              enrollment.status
                            )}
                          </span>
                        </td>

                        {/* Progress */}
                        <td className="px-5 py-4">
                          <div className="w-36">
                            <div className="mb-1.5 flex items-center justify-between text-xs">
                              <span className="text-slate-400">
                                Completed
                              </span>

                              <span className="font-semibold text-slate-700">
                                {progress}%
                              </span>
                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  progress >= 100
                                    ? "bg-emerald-500"
                                    : "bg-blue-600"
                                }`}
                                style={{
                                  width: `${progress}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* Date */}
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                          {formatDate(
                            enrollment.enrolledAt ||
                              enrollment.activatedAt ||
                              enrollment.createdAt
                          )}
                        </td>

                        {/* Payment */}
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold capitalize text-slate-700">
                            {String(paymentMethod).replaceAll(
                              "_",
                              " "
                            )}
                          </p>

                          <span
                            className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusClass(
                              paymentStatus
                            )}`}
                          >
                            {formatStatus(paymentStatus)}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/course-enrollments/${enrollment._id}`
                              )
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                            title="View enrollment details"
                            aria-label="View enrollment details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-4 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Page{" "}
              <span className="font-semibold text-slate-700">
                {currentPage}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {totalPages}
              </span>

              <span className="mx-2 text-slate-300">
                |
              </span>

              <span className="font-semibold text-slate-700">
                {totalEnrollments}
              </span>{" "}
              total enrollments
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.max(1, current - 1)
                  )
                }
                disabled={
                  !hasPreviousPage ||
                  isFetching
                }
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />

                Previous
              </button>

              <div className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white">
                {currentPage}
              </div>

              <button
                type="button"
                onClick={() =>
                  setPage((current) => current + 1)
                }
                disabled={
                  !hasNextPage ||
                  isFetching
                }
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next

                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}