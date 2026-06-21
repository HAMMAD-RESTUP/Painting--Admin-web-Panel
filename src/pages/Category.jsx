import {
  useMemo,
  useState,
} from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  ArrowLeft,
  BookOpen,
  Image as ImageIcon,
  Layers3,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import api from "../lib/api";

const CATEGORY_QUERY_KEY = [
  "admin-categories",
];

const initialFormState = {
  title: "",
  description: "",
  type: "painting",
  image: null,
};

const extractCategories = (payload) => {
  if (
    Array.isArray(
      payload?.data?.categories
    )
  ) {
    return payload.data.categories;
  }

  if (
    Array.isArray(payload?.data)
  ) {
    return payload.data;
  }

  if (
    Array.isArray(
      payload?.categories
    )
  ) {
    return payload.categories;
  }

  if (Array.isArray(payload)) {
    return payload;
  }

  return [];
};

const getErrorMessage = (
  error,
  fallbackMessage
) => {
  const errors =
    error?.response?.data?.errors;

  if (Array.isArray(errors)) {
    return errors
      .map((item) =>
        typeof item === "string"
          ? item
          : item?.message ||
            item?.msg ||
            "Validation error"
      )
      .join(", ");
  }

  return (
    error?.response?.data
      ?.message ||
    error?.message ||
    fallbackMessage
  );
};

const makeSlug = (
  value = ""
) => {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(
      /[^a-z0-9]+/g,
      "-"
    )
    .replace(
      /^-+|-+$/g,
      ""
    );
};

const getCategoryId = (
  category
) => {
  return (
    category?._id ||
    category?.id ||
    ""
  );
};

const getCategoryName = (
  category
) => {
  return (
    category?.title ||
    category?.name ||
    "Untitled"
  );
};

const getCategoryImage = (
  category
) => {
  if (!category?.image) {
    return "";
  }

  if (
    typeof category.image ===
    "string"
  ) {
    return category.image;
  }

  return (
    category.image?.url ||
    ""
  );
};

const getCategoryStatus = (
  category
) => {
  if (category?.status) {
    return category.status;
  }

  return category?.isActive ===
    false
    ? "Inactive"
    : "Active";
};

export default function Category() {
  const queryClient =
    useQueryClient();

  const [
    currentView,
    setCurrentView,
  ] = useState("list");

  const [
    searchText,
    setSearchText,
  ] = useState("");

  const [
    selectedType,
    setSelectedType,
  ] = useState("all");

  const [
    editingCategory,
    setEditingCategory,
  ] = useState(null);

  const [
    formData,
    setFormData,
  ] = useState(
    initialFormState
  );

  const [
    imagePreview,
    setImagePreview,
  ] = useState("");

  const [
    actionError,
    setActionError,
  ] = useState("");

  const isEditMode =
    Boolean(editingCategory);

  /*
  |--------------------------------------------------------------------------
  | Get Categories
  |--------------------------------------------------------------------------
  */

  const categoriesQuery =
    useQuery({
      queryKey:
        CATEGORY_QUERY_KEY,

      queryFn: async () => {
        const response =
          await api.get(
            "/category/get-all"
          );

        return extractCategories(
          response.data
        );
      },
    });

  const categories =
    categoriesQuery.data ??
    [];

  /*
  |--------------------------------------------------------------------------
  | Create / Update Category
  |--------------------------------------------------------------------------
  */

  const saveCategoryMutation =
    useMutation({
      mutationFn: async ({
        categoryId,
        payload,
      }) => {
        if (categoryId) {
          const response =
            await api.patch(
              `/category/update/${categoryId}`,
              payload
            );

          return response.data;
        }

        const response =
          await api.post(
            "/category/create",
            payload
          );

        return response.data;
      },

      onSuccess: async () => {
        await queryClient.invalidateQueries(
          {
            queryKey:
              CATEGORY_QUERY_KEY,
          }
        );

        resetForm();
        setCurrentView("list");
      },

      onError: (error) => {
        console.error(
          "Category save error:",
          error
        );

        setActionError(
          getErrorMessage(
            error,
            isEditMode
              ? "Failed to update category."
              : "Failed to create category."
          )
        );
      },
    });

  /*
  |--------------------------------------------------------------------------
  | Delete Category
  |--------------------------------------------------------------------------
  */

  const deleteCategoryMutation =
    useMutation({
      mutationFn: async (
        categoryId
      ) => {
        const response =
          await api.delete(
            `/category/delete/${categoryId}`
          );

        return response.data;
      },

      onSuccess: async () => {
        await queryClient.invalidateQueries(
          {
            queryKey:
              CATEGORY_QUERY_KEY,
          }
        );
      },

      onError: (error) => {
        console.error(
          "Category delete error:",
          error
        );

        setActionError(
          getErrorMessage(
            error,
            "Failed to delete category."
          )
        );
      },
    });

  /*
  |--------------------------------------------------------------------------
  | Filter Categories
  |--------------------------------------------------------------------------
  */

  const filteredCategories =
    useMemo(() => {
      const normalizedSearch =
        searchText
          .trim()
          .toLowerCase();

      return categories.filter(
        (category) => {
          const name =
            getCategoryName(
              category
            ).toLowerCase();

          const description =
            String(
              category?.description ||
                ""
            ).toLowerCase();

          const type =
            String(
              category?.type || ""
            ).toLowerCase();

          const slug =
            String(
              category?.slug ||
                makeSlug(name)
            ).toLowerCase();

          const matchesSearch =
            !normalizedSearch ||
            name.includes(
              normalizedSearch
            ) ||
            description.includes(
              normalizedSearch
            ) ||
            type.includes(
              normalizedSearch
            ) ||
            slug.includes(
              normalizedSearch
            );

          const matchesType =
            selectedType ===
              "all" ||
            type === selectedType;

          return (
            matchesSearch &&
            matchesType
          );
        }
      );
    }, [
      categories,
      searchText,
      selectedType,
    ]);

  /*
  |--------------------------------------------------------------------------
  | Category Counts
  |--------------------------------------------------------------------------
  */

  const paintingCount =
    categories.filter(
      (category) =>
        category?.type
          ?.toLowerCase() ===
        "painting"
    ).length;

  const courseCount =
    categories.filter(
      (category) =>
        category?.type
          ?.toLowerCase() ===
        "course"
    ).length;

  const summaryCards = [
    {
      title:
        "Total Categories",
      value: categories.length,
      icon: Layers3,
      iconBackground:
        "bg-blue-50",
      iconColor:
        "text-blue-600",
    },
    {
      title:
        "Painting Categories",
      value: paintingCount,
      icon: Palette,
      iconBackground:
        "bg-purple-50",
      iconColor:
        "text-purple-600",
    },
    {
      title:
        "Course Categories",
      value: courseCount,
      icon: BookOpen,
      iconBackground:
        "bg-emerald-50",
      iconColor:
        "text-emerald-600",
    },
  ];

  /*
  |--------------------------------------------------------------------------
  | Form Functions
  |--------------------------------------------------------------------------
  */

  function resetForm() {
    setFormData(
      initialFormState
    );

    setEditingCategory(
      null
    );

    setImagePreview("");

    setActionError("");
  }

  function openCreateForm() {
    resetForm();
    setCurrentView("form");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function openEditForm(
    category
  ) {
    setActionError("");

    setEditingCategory(
      category
    );

    setFormData({
      title:
        getCategoryName(
          category
        ),

      description:
        category?.description ||
        "",

      type:
        category?.type ||
        "painting",

      image: null,
    });

    setImagePreview(
      getCategoryImage(
        category
      )
    );

    setCurrentView("form");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function closeForm() {
    resetForm();
    setCurrentView("list");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function handleInputChange(
    event
  ) {
    const {
      name,
      value,
    } = event.target;

    setFormData(
      (previous) => ({
        ...previous,
        [name]: value,
      })
    );

    if (actionError) {
      setActionError("");
    }
  }

  function handleImageChange(
    event
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    setFormData(
      (previous) => ({
        ...previous,
        image: file,
      })
    );

    setImagePreview(
      URL.createObjectURL(
        file
      )
    );

    setActionError("");
  }

  function removeSelectedImage() {
    setFormData(
      (previous) => ({
        ...previous,
        image: null,
      })
    );

    setImagePreview("");
  }

  function handleSubmit(
    event
  ) {
    event.preventDefault();

    setActionError("");

    const title =
      formData.title.trim();

    const description =
      formData.description.trim();

    if (!title) {
      setActionError(
        "Category title is required."
      );

      return;
    }

    if (!formData.type) {
      setActionError(
        "Category type is required."
      );

      return;
    }

    if (
      !isEditMode &&
      !formData.image
    ) {
      setActionError(
        "Category image is required."
      );

      return;
    }

    const payload =
      new FormData();

    payload.append(
      "title",
      title
    );

    payload.append(
      "description",
      description
    );

    payload.append(
      "type",
      formData.type
    );

    if (formData.image) {
      payload.append(
        "image",
        formData.image
      );
    }

    saveCategoryMutation.mutate(
      {
        categoryId:
          isEditMode
            ? getCategoryId(
                editingCategory
              )
            : null,

        payload,
      }
    );
  }

  function handleDelete(
    categoryId
  ) {
    setActionError("");

    if (!categoryId) {
      setActionError(
        "Category ID not found."
      );

      return;
    }

    const shouldDelete =
      window.confirm(
        "Are you sure you want to delete this category?"
      );

    if (!shouldDelete) {
      return;
    }

    deleteCategoryMutation.mutate(
      categoryId
    );
  }

  const queryError =
    categoriesQuery.isError
      ? getErrorMessage(
          categoriesQuery.error,
          "Failed to load categories."
        )
      : "";

  const displayedError =
    actionError || queryError;

  /*
  |--------------------------------------------------------------------------
  | Category Form Screen
  |--------------------------------------------------------------------------
  */

  if (currentView === "form") {
    return (
      <div className="min-h-full bg-[#f7f8fc]">
        <main className="px-5 py-6 sm:px-6 lg:px-7">
          {/* Form Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <button
                type="button"
                onClick={closeForm}
                className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
              >
                <ArrowLeft className="h-4 w-4" />

                Back to Categories
              </button>

              <h1 className="text-[28px] font-bold tracking-tight text-[#101828]">
                {isEditMode
                  ? "Update Category"
                  : "Add Category"}
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                {isEditMode
                  ? "Update the selected category information."
                  : "Create a new painting or course category."}
              </p>
            </div>
          </div>

          {/* Error */}
          {displayedError && (
            <div
              role="alert"
              className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <span>
                {displayedError}
              </span>

              <button
                type="button"
                onClick={() =>
                  setActionError("")
                }
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Form Card */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
              <h2 className="text-base font-bold text-[#101828]">
                Category Information
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Fill in the category details below.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-5 sm:p-6"
            >
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
                {/* Left Side */}
                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="category-title"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Category Title
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <input
                      id="category-title"
                      name="title"
                      type="text"
                      value={
                        formData.title
                      }
                      onChange={
                        handleInputChange
                      }
                      disabled={
                        saveCategoryMutation.isPending
                      }
                      placeholder="Enter category title"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="category-type"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Category Type
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <select
                      id="category-type"
                      name="type"
                      value={
                        formData.type
                      }
                      onChange={
                        handleInputChange
                      }
                      disabled={
                        saveCategoryMutation.isPending
                      }
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="painting">
                        Painting
                      </option>

                      <option value="course">
                        Course
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="category-description"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Description
                    </label>

                    <textarea
                      id="category-description"
                      name="description"
                      rows="7"
                      value={
                        formData.description
                      }
                      onChange={
                        handleInputChange
                      }
                      disabled={
                        saveCategoryMutation.isPending
                      }
                      placeholder="Write category description..."
                      className="w-full resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Image Side */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category Image
                    {!isEditMode && (
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    )}
                  </label>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <label
                      htmlFor="category-image"
                      className="flex h-[230px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-white text-center transition hover:border-blue-400 hover:bg-blue-50/30"
                    >
                      {imagePreview ? (
                        <img
                          src={
                            imagePreview
                          }
                          alt="Category preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <>
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                            <Upload className="h-6 w-6 text-blue-600" />
                          </div>

                          <p className="mt-4 text-sm font-semibold text-slate-700">
                            Click to upload image
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            PNG, JPG or WEBP
                          </p>
                        </>
                      )}
                    </label>

                    <input
                      id="category-image"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      onChange={
                        handleImageChange
                      }
                      disabled={
                        saveCategoryMutation.isPending
                      }
                      className="hidden"
                    />

                    {imagePreview && (
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="truncate text-xs text-slate-500">
                          Image selected
                        </p>

                        <button
                          type="button"
                          onClick={
                            removeSelectedImage
                          }
                          disabled={
                            saveCategoryMutation.isPending
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 transition hover:text-red-600 disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />

                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={
                    saveCategoryMutation.isPending
                  }
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saveCategoryMutation.isPending
                  }
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />

                  {saveCategoryMutation.isPending
                    ? isEditMode
                      ? "Updating..."
                      : "Saving..."
                    : isEditMode
                      ? "Update Category"
                      : "Save Category"}
                </button>
              </div>
            </form>
          </section>
        </main>
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Category List Screen
  |--------------------------------------------------------------------------
  */

  return (
    <div className="min-h-full bg-[#f7f8fc]">
      <main className="px-5 py-6 sm:px-6 lg:px-7">
        {/* Page Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight text-[#101828]">
              Categories
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Create and manage painting and course categories.
            </p>
          </div>

          <button
            type="button"
            onClick={
              openCreateForm
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />

            Add Category
          </button>
        </div>

        {/* Error */}
        {displayedError && (
          <div
            role="alert"
            className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span>
              {displayedError}
            </span>

            <button
              type="button"
              onClick={() =>
                setActionError("")
              }
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summaryCards.map(
            (card) => {
              const Icon =
                card.icon;

              return (
                <div
                  key={card.title}
                  className="flex min-h-[112px] items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div
                    className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${card.iconBackground}`}
                  >
                    <Icon
                      className={`h-6 w-6 ${card.iconColor}`}
                    />
                  </div>

                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
                      {card.title}
                    </p>

                    <p className="mt-1 text-2xl font-bold text-[#101828]">
                      {categoriesQuery.isPending
                        ? "..."
                        : card.value}
                    </p>
                  </div>
                </div>
              );
            }
          )}
        </div>

        {/* Search and Filter */}
        <section className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                value={
                  searchText
                }
                onChange={(
                  event
                ) =>
                  setSearchText(
                    event.target.value
                  )
                }
                placeholder="Search categories..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="flex w-full gap-3 sm:w-auto">
              <select
                value={
                  selectedType
                }
                onChange={(
                  event
                ) =>
                  setSelectedType(
                    event.target.value
                  )
                }
                className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:min-w-[150px]"
              >
                <option value="all">
                  All Types
                </option>

                <option value="painting">
                  Painting
                </option>

                <option value="course">
                  Course
                </option>
              </select>

              <button
                type="button"
                onClick={() =>
                  categoriesQuery.refetch()
                }
                disabled={
                  categoriesQuery.isFetching
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    categoriesQuery.isFetching
                      ? "animate-spin"
                      : ""
                  }`}
                />

                <span className="hidden sm:inline">
                  Refresh
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Categories Table */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-[#101828]">
                Category List
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Showing{" "}
                {
                  filteredCategories.length
                }{" "}
                of{" "}
                {categories.length}{" "}
                categories
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px]">
              <thead className="bg-slate-50/80">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">
                    #
                  </th>

                  <th className="px-5 py-3.5">
                    Category
                  </th>

                  <th className="px-5 py-3.5">
                    Description
                  </th>

                  <th className="px-5 py-3.5">
                    Type
                  </th>

                  <th className="px-5 py-3.5">
                    Status
                  </th>

                  <th className="px-5 py-3.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {categoriesQuery.isPending ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-5 py-16 text-center text-sm text-slate-500"
                    >
                      Loading categories...
                    </td>
                  </tr>
                ) : filteredCategories.length ===
                  0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-5 py-16 text-center"
                    >
                      <ImageIcon className="mx-auto h-9 w-9 text-slate-300" />

                      <p className="mt-3 text-sm font-semibold text-slate-600">
                        No categories found
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Click Add Category to create a new category.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map(
                    (
                      category,
                      index
                    ) => {
                      const id =
                        getCategoryId(
                          category
                        );

                      const name =
                        getCategoryName(
                          category
                        );

                      const imageUrl =
                        getCategoryImage(
                          category
                        );

                      const type =
                        category?.type
                          ?.toLowerCase() ||
                        "";

                      const status =
                        getCategoryStatus(
                          category
                        );

                      const slug =
                        category?.slug ||
                        makeSlug(name);

                      return (
                        <tr
                          key={
                            id ||
                            index
                          }
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-5 py-4 text-sm font-medium text-slate-400">
                            {index + 1}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              {imageUrl ? (
                                <img
                                  src={
                                    imageUrl
                                  }
                                  alt={
                                    name
                                  }
                                  className="h-12 w-12 flex-shrink-0 rounded-lg border border-slate-200 object-cover"
                                />
                              ) : (
                                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100">
                                  <ImageIcon className="h-5 w-5 text-slate-400" />
                                </div>
                              )}

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-800">
                                  {name}
                                </p>

                                <p className="mt-0.5 max-w-[180px] truncate text-xs text-slate-400">
                                  {slug}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="max-w-[260px] px-5 py-4">
                            <p className="line-clamp-2 text-sm text-slate-500">
                              {category?.description ||
                                "No description"}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${
                                type ===
                                "painting"
                                  ? "bg-blue-50 text-blue-600"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {type ===
                              "painting"
                                ? "Painting"
                                : type ===
                                    "course"
                                  ? "Course"
                                  : "Unknown"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${
                                status ===
                                "Active"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-red-50 text-red-600"
                              }`}
                            >
                              {status}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  openEditForm(
                                    category
                                  )
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                                title="Edit category"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(
                                    id
                                  )
                                }
                                disabled={
                                  deleteCategoryMutation.isPending
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-500 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                title="Delete category"
                              >
                                <Trash2 className="h-4 w-4" />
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
        </section>
      </main>
    </div>
  );
}