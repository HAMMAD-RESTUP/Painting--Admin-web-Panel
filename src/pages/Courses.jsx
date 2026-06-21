import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const Courses = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);

  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("all");

  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  const getCourseId = (course) => {
    return course?._id || course?.id || "";
  };

  const getThumbnailUrl = (course) => {
    if (course?.thumbnail?.url) {
      return course.thumbnail.url;
    }

    if (course?.image) {
      return course.image;
    }

    return "";
  };

  const getCategoryId = (course) => {
    if (!course?.category) {
      return "";
    }

    if (typeof course.category === "object") {
      return course.category._id || course.category.id || "";
    }

    return course.category;
  };

  const getCategoryName = (course) => {
    if (!course?.category) {
      return "N/A";
    }

    if (typeof course.category === "object") {
      return (
        course.category.title ||
        course.category.name ||
        "N/A"
      );
    }

    const category = categories.find(
      (item) =>
        item._id === course.category ||
        item.id === course.category
    );

    return category?.title || category?.name || "N/A";
  };

  const makeSlug = (text = "") => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const formatDate = (date) => {
    if (!date) {
      return "N/A";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString();
  };

  const formatPrice = (price) => {
    if (
      price === undefined ||
      price === null ||
      price === ""
    ) {
      return "N/A";
    }

    return `AED ${Number(price).toLocaleString()}`;
  };

  const extractArray = (payload) => {
    if (Array.isArray(payload?.data)) {
      return payload.data;
    }

    if (Array.isArray(payload?.courses)) {
      return payload.courses;
    }

    if (Array.isArray(payload?.data?.courses)) {
      return payload.data.courses;
    }

    if (Array.isArray(payload?.categories)) {
      return payload.categories;
    }

    if (Array.isArray(payload?.data?.categories)) {
      return payload.data.categories;
    }

    if (Array.isArray(payload)) {
      return payload;
    }

    return [];
  };

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/api/v1/admin/course/get-all"
      );

      const result = extractArray(response.data);

      setCourses(result);
    } catch (err) {
      console.log("Course fetch error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.join(", ") ||
          err.message ||
          "Failed to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get(
        "/api/v1/admin/category/get-all"
      );

      const result = extractArray(response.data);

      setCategories(result);
    } catch (err) {
      console.log("Category fetch error:", err);
    }
  };

  useEffect(() => {
    fetchCourses();
    fetchCategories();
  }, []);

  const courseCategories = useMemo(() => {
    return categories.filter(
      (category) => category?.type === "course"
    );
  }, [categories]);

  const filteredCourses = useMemo(() => {
    const search = searchText.trim().toLowerCase();

    return courses.filter((course) => {
      const title =
        course?.title?.toLowerCase() || "";

      const description =
        course?.description?.toLowerCase() || "";

      const categoryName =
        getCategoryName(course).toLowerCase();

      const matchesSearch =
        !search ||
        title.includes(search) ||
        description.includes(search) ||
        categoryName.includes(search);

      const matchesCategory =
        selectedCategory === "all" ||
        getCategoryId(course) === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [
    courses,
    categories,
    searchText,
    selectedCategory,
  ]);

  const publishedCount = useMemo(() => {
    return courses.filter((course) => !course?.draft)
      .length;
  }, [courses]);

  const draftCount = useMemo(() => {
    return courses.filter((course) => course?.draft)
      .length;
  }, [courses]);

  const featuredCount = useMemo(() => {
    return courses.filter((course) => course?.featured)
      .length;
  }, [courses]);

  const handleDelete = async (course) => {
    const courseId = getCourseId(course);

    if (!courseId) {
      setError("Course id not found.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.title}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(courseId);
      setError("");

      await api.delete(
        `/api/v1/admin/course/delete/${courseId}`
      );

      setCourses((previousCourses) =>
        previousCourses.filter(
          (item) => getCourseId(item) !== courseId
        )
      );
    } catch (err) {
      console.log("Course delete error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to delete course."
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 text-gray-800 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Courses
            </h1>

            <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
              <span>Home</span>
              <span>&gt;</span>
              <span className="font-medium text-blue-600">
                Courses
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/courses/add")}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            + Add Course
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Courses"
            value={courses.length}
            subtitle="All Courses"
            type="total"
          />

          <StatCard
            title="Published Courses"
            value={publishedCount}
            subtitle="Active Courses"
            type="published"
          />

          <StatCard
            title="Featured Courses"
            value={featuredCount}
            subtitle="Featured Courses"
            type="featured"
          />

          <StatCard
            title="Draft Courses"
            value={draftCount}
            subtitle="Unpublished Courses"
            type="draft"
          />
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="w-full md:w-56">
            <select
              value={selectedCategory}
              onChange={(event) =>
                setSelectedCategory(event.target.value)
              }
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">
                All Categories
              </option>

              {courseCategories.map((category) => {
                const categoryId =
                  category._id || category.id;

                return (
                  <option
                    key={categoryId}
                    value={categoryId}
                  >
                    {category.title || category.name}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>

            <input
              type="text"
              value={searchText}
              onChange={(event) =>
                setSearchText(event.target.value)
              }
              placeholder="Search courses..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Courses Table */}
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-6 py-4">#</th>
                  <th className="px-6 py-4">
                    Thumbnail
                  </th>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">
                    Category
                  </th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">
                    Featured
                  </th>
                  <th className="px-6 py-4">
                    Created At
                  </th>
                  <th className="px-6 py-4 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 text-sm">
                {loading ? (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      Loading courses...
                    </td>
                  </tr>
                ) : filteredCourses.length === 0 ? (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No courses found.
                    </td>
                  </tr>
                ) : (
                  filteredCourses.map(
                    (course, index) => {
                      const courseId =
                        getCourseId(course);

                      const thumbnailUrl =
                        getThumbnailUrl(course);

                      const categoryName =
                        getCategoryName(course);

                      const isDeleting =
                        deletingId === courseId;

                      return (
                        <tr
                          key={courseId || index}
                          className="transition hover:bg-gray-50"
                        >
                          <td className="px-6 py-4 text-gray-400">
                            {index + 1}
                          </td>

                          <td className="px-6 py-4">
                            {thumbnailUrl ? (
                              <img
                                src={thumbnailUrl}
                                alt={course.title}
                                className="h-14 w-14 rounded-lg border border-gray-200 object-cover"
                              />
                            ) : (
                              <div className="h-14 w-14 rounded-lg bg-gray-100" />
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <p className="font-semibold text-gray-800">
                              {course.title}
                            </p>

                            <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                              slug:{" "}
                              {course.slug ||
                                makeSlug(course.title)}
                            </p>
                          </td>

                          <td className="px-6 py-4">
                            <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600">
                              {categoryName}
                            </span>
                          </td>

                          <td className="px-6 py-4 font-medium text-gray-800">
                            {formatPrice(course.price)}
                          </td>

                          <td className="px-6 py-4">
                            {course?.draft ? (
                              <span className="rounded-md bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600">
                                Draft
                              </span>
                            ) : (
                              <span className="rounded-md bg-green-50 px-2.5 py-1 text-xs font-medium text-green-600">
                                Published
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4">
                            {course?.featured ? (
                              <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-600">
                                Featured
                              </span>
                            ) : (
                              <span className="text-xs text-gray-400">
                                No
                              </span>
                            )}
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-gray-500">
                            {formatDate(
                              course.createdAt
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(
                                    `/courses/edit/${courseId}`,
                                    {
                                      state: {
                                        course,
                                      },
                                    }
                                  )
                                }
                                className="rounded-md bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                                title="Edit Course"
                              >
                                <svg
                                  className="h-4 w-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                                  />
                                </svg>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(course)
                                }
                                disabled={isDeleting}
                                className="rounded-md bg-red-50 p-2 text-red-500 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                title="Delete Course"
                              >
                                {isDeleting ? (
                                  <span className="block h-4 w-4 animate-spin rounded-full border-2 border-red-300 border-t-red-600" />
                                ) : (
                                  <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                  </svg>
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }
                  )
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-gray-100 px-6 py-4 text-xs font-medium text-gray-500">
            Showing {filteredCourses.length} of{" "}
            {courses.length} results
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({
  title,
  value,
  subtitle,
  type,
}) => {
  const styles = {
    total: {
      background: "bg-purple-100",
      color: "text-purple-600",
    },
    published: {
      background: "bg-green-100",
      color: "text-green-600",
    },
    featured: {
      background: "bg-amber-100",
      color: "text-amber-600",
    },
    draft: {
      background: "bg-rose-100",
      color: "text-rose-600",
    },
  };

  const currentStyle = styles[type] || styles.total;

  return (
    <div className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-xl ${currentStyle.background} ${currentStyle.color}`}
      >
        {type === "featured" ? (
          <svg
            className="h-6 w-6"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ) : type === "published" ? (
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              d="M5 13l4 4L19 7"
            />
          </svg>
        ) : type === "draft" ? (
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16M4 18h10"
            />
          </svg>
        ) : (
          <svg
            className="h-6 w-6"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z" />
          </svg>
        )}
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
          {title}
        </p>

        <h3 className="text-2xl font-bold text-gray-800">
          {value}
        </h3>

        <p className="text-xs text-gray-400">
          {subtitle}
        </p>
      </div>
    </div>
  );
};

export default Courses;