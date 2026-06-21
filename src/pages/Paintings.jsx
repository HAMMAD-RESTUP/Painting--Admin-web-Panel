import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useNavigate } from "react-router-dom";

import {
  deletePainting,
  getAdminPaintings,
  getPaintingCategories,
} from "../services/painting.service.js";

const formatDate = (date) => {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  iconClasses,
}) => {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconClasses}`}
      >
        {icon}
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
          {title}
        </p>

        <h3 className="text-2xl font-bold text-gray-800">
          {value ?? 0}
        </h3>

        <p className="mt-0.5 text-xs text-gray-400">
          {subtitle}
        </p>
      </div>
    </div>
  );
};

const Painting = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [selectedCategory, setSelectedCategory] =
    useState("");

  const [selectedStatus, setSelectedStatus] =
    useState("");

  const [selectedFeatured, setSelectedFeatured] =
    useState("");

  const [page, setPage] = useState(1);

  const limit = 10;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => {
      clearTimeout(timer);
    };
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [
    debouncedSearch,
    selectedCategory,
    selectedStatus,
    selectedFeatured,
  ]);

  const queryParams = useMemo(() => {
    const params = {
      page,
      limit,
    };

    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

    if (selectedCategory) {
      params.category = selectedCategory;
    }

    if (selectedStatus) {
      params.status = selectedStatus;
    }

    if (selectedFeatured) {
      params.featured = selectedFeatured;
    }

    return params;
  }, [
    page,
    debouncedSearch,
    selectedCategory,
    selectedStatus,
    selectedFeatured,
  ]);

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery({
    queryKey: ["painting-categories"],
    queryFn: getPaintingCategories,
  });

  const {
    data: paintingResponse,
    isLoading,
    isFetching,
    isError,
    error,
  } = useQuery({
    queryKey: [
      "admin-paintings",
      queryParams,
    ],

    queryFn: () =>
      getAdminPaintings(queryParams),

    placeholderData: (previousData) =>
      previousData,
  });

  const paintings = Array.isArray(
    paintingResponse?.data
  )
    ? paintingResponse.data
    : [];

  const stats = paintingResponse?.stats || {
    total: 0,
    active: 0,
    featured: 0,
    outOfStock: 0,
  };

  const pagination =
    paintingResponse?.pagination || {
      currentPage: page,
      limit,
      totalResults: 0,
      totalPages: 1,
    };

  const deleteMutation = useMutation({
    mutationFn: deletePainting,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-paintings"],
      });
    },
  });

  const handleDelete = (painting) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${painting.title}"?`
    );

    if (!confirmDelete) return;

    deleteMutation.mutate(painting._id);
  };

  const totalPages = Math.max(
    Number(pagination.totalPages) || 1,
    1
  );

  const totalResults =
    Number(pagination.totalResults) || 0;

  const startResult =
    paintings.length === 0
      ? 0
      : (page - 1) * limit + 1;

  const endResult =
    paintings.length === 0
      ? 0
      : startResult + paintings.length - 1;

  return (
    <div className="min-h-screen bg-gray-50 p-4 font-sans text-gray-800 md:p-8">
      {/* Header */}
      <div className="mx-auto mb-8 flex max-w-7xl flex-col justify-between md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-gray-900">
            Paintings
          </h1>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Home</span>

            <span className="text-gray-400">
              &gt;
            </span>

            <span className="font-medium text-blue-600">
              Paintings
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate("/paintings/add")
          }
          className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 md:mt-0"
        >
          <span className="text-lg leading-none">
            +
          </span>

          <span>Add Painting</span>
        </button>
      </div>

      {/* Stats */}
      <div className="mx-auto mb-8 grid max-w-7xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Paintings"
          value={stats.total}
          subtitle="All Paintings"
          iconClasses="bg-purple-100 text-purple-600"
          icon={
            <svg
              className="h-6 w-6"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" />
            </svg>
          }
        />

        <StatCard
          title="Active Paintings"
          value={stats.active}
          subtitle="Published Paintings"
          iconClasses="bg-green-50 text-green-500"
          icon={
            <svg
              className="h-6 w-6"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.7a1 1 0 00-1.4-1.4L9 10.2 7.7 8.9a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          }
        />

        <StatCard
          title="Featured Paintings"
          value={stats.featured}
          subtitle="Featured Items"
          iconClasses="bg-amber-50 text-amber-500"
          icon={
            <svg
              className="h-6 w-6"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          }
        />

        <StatCard
          title="Out of Stock"
          value={stats.outOfStock}
          subtitle="Paintings"
          iconClasses="bg-rose-50 text-rose-500"
          icon={
            <svg
              className="h-6 w-6"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm4 4a1 1 0 00-2 0v6a1 1 0 102 0V7zm6 0a1 1 0 10-2 0v6a1 1 0 102 0V7z"
                clipRule="evenodd"
              />
            </svg>
          }
        />
      </div>

      {/* Filters */}
      <div className="mx-auto mb-4 flex max-w-7xl flex-col items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm lg:flex-row">
        <div className="flex w-full flex-col flex-wrap items-center gap-3 sm:flex-row lg:w-auto">
          <select
            value={selectedCategory}
            onChange={(event) =>
              setSelectedCategory(
                event.target.value
              )
            }
            disabled={categoriesLoading}
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-48"
          >
            <option value="">
              All Categories
            </option>

            {categories.map((category) => (
              <option
                key={category._id}
                value={category._id}
              >
                {category.title}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(event) =>
              setSelectedStatus(
                event.target.value
              )
            }
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-40"
          >
            <option value="">
              All Status
            </option>

            <option value="active">
              Active
            </option>

            <option value="inactive">
              Inactive
            </option>
          </select>

          <select
            value={selectedFeatured}
            onChange={(event) =>
              setSelectedFeatured(
                event.target.value
              )
            }
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-44"
          >
            <option value="">
              All Featured
            </option>

            <option value="true">
              Featured
            </option>

            <option value="false">
              Not Featured
            </option>
          </select>
        </div>

        <div className="relative w-full lg:w-72">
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
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search paintings..."
            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Errors */}
      {categoriesError && (
        <div className="mx-auto mb-4 max-w-7xl rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Painting categories load nahi ho
          sakin.
        </div>
      )}

      {isError && (
        <div className="mx-auto mb-4 max-w-7xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error?.response?.data?.message ||
            error?.message ||
            "Paintings load nahi ho sakin."}
        </div>
      )}

      {deleteMutation.isError && (
        <div className="mx-auto mb-4 max-w-7xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {deleteMutation.error?.response?.data
            ?.message ||
            "Painting delete nahi ho saki."}
        </div>
      )}

      {/* Table */}
      <div className="mx-auto max-w-7xl overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4">
                  #
                </th>

                <th className="px-6 py-4">
                  Image
                </th>

                <th className="px-6 py-4">
                  Title
                </th>

                <th className="px-6 py-4">
                  Category
                </th>

                <th className="px-6 py-4">
                  Price
                </th>

                <th className="px-6 py-4">
                  Stock
                </th>

                <th className="px-6 py-4">
                  Status
                </th>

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

            <tbody className="divide-y divide-gray-50 text-sm">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-6 py-16 text-center text-gray-500"
                  >
                    Loading paintings...
                  </td>
                </tr>
              ) : paintings.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-6 py-16 text-center text-gray-500"
                  >
                    No paintings found.
                  </td>
                </tr>
              ) : (
                paintings.map(
                  (painting, index) => (
                    <tr
                      key={painting._id}
                      className="transition-colors hover:bg-gray-50/60"
                    >
                      <td className="px-6 py-4 font-medium text-gray-400">
                        {(page - 1) * limit +
                          index +
                          1}
                      </td>

                      <td className="px-6 py-4">
                        {painting.image?.url ? (
                          <img
                            src={
                              painting.image.url
                            }
                            alt={
                              painting.title
                            }
                            className="h-12 w-12 rounded-lg border border-gray-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                            No image
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-800">
                          {painting.title}
                        </div>

                        <div className="mt-0.5 max-w-48 truncate text-xs text-gray-400">
                          slug:{" "}
                          {painting.slug}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-600">
                          {painting.category
                            ?.title || "—"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-800">
                        AED{" "}
                        {Number(
                          painting.price || 0
                        ).toFixed(2)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={
                            Number(
                              painting.stock
                            ) === 0
                              ? "font-medium text-red-500"
                              : "text-gray-700"
                          }
                        >
                          {painting.stock}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded px-2.5 py-1 text-xs font-medium capitalize ${
                            painting.status ===
                            "active"
                              ? "bg-green-50 text-green-600"
                              : "bg-red-50 text-red-500"
                          }`}
                        >
                          {painting.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded px-2.5 py-1 text-xs font-medium ${
                            painting.featured
                              ? "bg-green-50 text-green-600"
                              : "bg-gray-50 text-gray-500"
                          }`}
                        >
                          {painting.featured
                            ? "Yes"
                            : "No"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-gray-500">
                        {formatDate(
                          painting.createdAt
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/paintings/edit/${painting._id}`
                              )
                            }
                            className="rounded-md bg-blue-50 p-2 text-blue-600 transition-colors hover:bg-blue-100"
                            title="Edit painting"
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
                            disabled={
                              deleteMutation.isPending
                            }
                            onClick={() =>
                              handleDelete(
                                painting
                              )
                            }
                            className="rounded-md bg-red-50 p-2 text-red-500 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                            title="Delete painting"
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
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862A2 2 0 015.867 19.142L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 bg-white px-6 py-4 text-xs font-medium text-gray-500 sm:flex-row">
          <div>
            Showing {startResult} to{" "}
            {endResult} of {totalResults}{" "}
            results
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={
                page <= 1 || isFetching
              }
              onClick={() =>
                setPage((currentPage) =>
                  Math.max(
                    currentPage - 1,
                    1
                  )
                )
              }
              className="rounded-lg border border-gray-200 px-3 py-2 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="rounded-lg bg-blue-600 px-3 py-2 text-white">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={
                page >= totalPages ||
                isFetching
              }
              onClick={() =>
                setPage((currentPage) =>
                  Math.min(
                    currentPage + 1,
                    totalPages
                  )
                )
              }
              className="rounded-lg border border-gray-200 px-3 py-2 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Painting;