import {
  useEffect,
  useState,
} from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  createPainting,
  getAdminPaintingById,
  getPaintingCategories,
  updatePainting,
} from "../services/painting.service.js";

const initialFormData = {
  title: "",
  description: "",
  price: "",
  stock: "0",
  category: "",
  status: "active",
  featured: false,
};

const PaintingForm = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState(
    initialFormData
  );

  const [imageFile, setImageFile] =
    useState(null);

  const [imagePreview, setImagePreview] =
    useState("");

  const [formError, setFormError] =
    useState("");

  /*
  |--------------------------------------------------------------------------
  | Get painting categories
  |--------------------------------------------------------------------------
  */

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery({
    queryKey: ["painting-categories"],
    queryFn: getPaintingCategories,
  });

  /*
  |--------------------------------------------------------------------------
  | Get single painting in edit mode
  |--------------------------------------------------------------------------
  */

  const {
    data: paintingResponse,
    isLoading: paintingLoading,
    isError: paintingLoadError,
    error: paintingError,
  } = useQuery({
    queryKey: [
      "admin-painting",
      id,
    ],

    queryFn: () =>
      getAdminPaintingById(id),

    enabled: isEditMode,
  });

  /*
  |--------------------------------------------------------------------------
  | Fill form when editing
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!isEditMode) return;

    const painting =
      paintingResponse?.data;

    if (!painting) return;

    setFormData({
      title:
        painting.title || "",

      description:
        painting.description || "",

      price:
        painting.price !== undefined
          ? String(painting.price)
          : "",

      stock:
        painting.stock !== undefined
          ? String(painting.stock)
          : "0",

      category:
        painting.category?._id ||
        painting.category ||
        "",

      status:
        painting.status || "active",

      featured:
        Boolean(painting.featured),
    });

    setImagePreview(
      painting.image?.url || ""
    );
  }, [
    paintingResponse,
    isEditMode,
  ]);

  /*
  |--------------------------------------------------------------------------
  | Remove blob image URL
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    return () => {
      if (
        imagePreview &&
        imagePreview.startsWith("blob:")
      ) {
        URL.revokeObjectURL(
          imagePreview
        );
      }
    };
  }, [imagePreview]);

  /*
  |--------------------------------------------------------------------------
  | Create or update mutation
  |--------------------------------------------------------------------------
  */

  const paintingMutation =
    useMutation({
      mutationFn: async (
        paintingFormData
      ) => {
        if (isEditMode) {
          return updatePainting({
            id,
            formData:
              paintingFormData,
          });
        }

        return createPainting(
          paintingFormData
        );
      },

      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: [
            "admin-paintings",
          ],
        });

        await queryClient.invalidateQueries({
          queryKey: [
            "admin-painting",
            id,
          ],
        });

        navigate("/paintings");
      },
    });

  /*
  |--------------------------------------------------------------------------
  | Input change
  |--------------------------------------------------------------------------
  */

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData((previousData) => ({
      ...previousData,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setFormError("");
  };

  /*
  |--------------------------------------------------------------------------
  | Image change
  |--------------------------------------------------------------------------
  */

  const handleImageChange = (
    event
  ) => {
    const selectedFile =
      event.target.files?.[0];

    if (!selectedFile) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      !allowedTypes.includes(
        selectedFile.type
      )
    ) {
      setFormError(
        "Only JPG, PNG and WEBP images are allowed."
      );

      event.target.value = "";
      return;
    }

    const maximumFileSize =
      5 * 1024 * 1024;

    if (
      selectedFile.size >
      maximumFileSize
    ) {
      setFormError(
        "Image size must be less than 5MB."
      );

      event.target.value = "";
      return;
    }

    if (
      imagePreview &&
      imagePreview.startsWith("blob:")
    ) {
      URL.revokeObjectURL(
        imagePreview
      );
    }

    setImageFile(selectedFile);

    setImagePreview(
      URL.createObjectURL(
        selectedFile
      )
    );

    setFormError("");
  };

  /*
  |--------------------------------------------------------------------------
  | Remove selected image
  |--------------------------------------------------------------------------
  */

  const handleRemoveImage = () => {
    if (
      imagePreview &&
      imagePreview.startsWith("blob:")
    ) {
      URL.revokeObjectURL(
        imagePreview
      );
    }

    setImageFile(null);

    if (isEditMode) {
      setImagePreview(
        paintingResponse?.data?.image
          ?.url || ""
      );
    } else {
      setImagePreview("");
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Validate form
  |--------------------------------------------------------------------------
  */

  const validateForm = () => {
    if (
      formData.title.trim().length <
      3
    ) {
      return "Painting title must be at least 3 characters.";
    }

    if (
      formData.description.trim()
        .length < 10
    ) {
      return "Description must be at least 10 characters.";
    }

    if (!formData.category) {
      return "Please select a painting category.";
    }

    if (
      formData.price === "" ||
      Number.isNaN(
        Number(formData.price)
      ) ||
      Number(formData.price) < 0
    ) {
      return "Please enter a valid painting price.";
    }

    if (
      formData.stock === "" ||
      Number.isNaN(
        Number(formData.stock)
      ) ||
      Number(formData.stock) < 0
    ) {
      return "Please enter valid stock.";
    }

    if (
      !Number.isInteger(
        Number(formData.stock)
      )
    ) {
      return "Stock must be a whole number.";
    }

    if (
      !isEditMode &&
      !imageFile
    ) {
      return "Painting image is required.";
    }

    return "";
  };

  /*
  |--------------------------------------------------------------------------
  | Submit form
  |--------------------------------------------------------------------------
  */

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationError =
      validateForm();

    if (validationError) {
      setFormError(
        validationError
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    setFormError("");

    const payload = new FormData();

    payload.append(
      "title",
      formData.title.trim()
    );

    payload.append(
      "description",
      formData.description.trim()
    );

    payload.append(
      "price",
      formData.price
    );

    payload.append(
      "stock",
      formData.stock
    );

    payload.append(
      "category",
      formData.category
    );

    payload.append(
      "status",
      formData.status
    );

    payload.append(
      "featured",
      String(formData.featured)
    );

    if (imageFile) {
      payload.append(
        "image",
        imageFile
      );
    }

    paintingMutation.mutate(
      payload
    );
  };

  /*
  |--------------------------------------------------------------------------
  | Loading state
  |--------------------------------------------------------------------------
  */

  if (
    isEditMode &&
    paintingLoading
  ) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

          <p className="text-sm text-gray-500">
            Loading painting...
          </p>
        </div>
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Painting load error
  |--------------------------------------------------------------------------
  */

  if (
    isEditMode &&
    paintingLoadError
  ) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
            <p className="font-semibold">
              Painting could not be
              loaded.
            </p>

            <p className="mt-1 text-sm">
              {paintingError?.response
                ?.data?.message ||
                paintingError?.message ||
                "Something went wrong."}
            </p>

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/paintings"
                )
              }
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Back to Paintings
            </button>
          </div>
        </div>
      </div>
    );
  }

  const backendError =
    paintingMutation.error?.response
      ?.data?.message ||
    paintingMutation.error?.message;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Page Header */}

        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode
                ? "Edit Painting"
                : "Add Painting"}
            </h1>

            <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
              <span>Home</span>

              <span>&gt;</span>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/paintings"
                  )
                }
                className="hover:text-blue-600"
              >
                Paintings
              </button>

              <span>&gt;</span>

              <span className="font-medium text-blue-600">
                {isEditMode
                  ? "Edit"
                  : "Add"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate("/paintings")
            }
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
          >
            Back to Paintings
          </button>
        </div>

        {/* Error Messages */}

        {(formError ||
          backendError) && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {formError ||
              backendError}
          </div>
        )}

        {categoriesError && (
          <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            Painting categories could
            not be loaded.
          </div>
        )}

        {/* Form */}

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
        >
          <div className="p-5 md:p-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Title */}

              <div className="md:col-span-2">
                <label
                  htmlFor="title"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Painting Title
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <input
                  id="title"
                  type="text"
                  name="title"
                  value={
                    formData.title
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Enter painting title"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Category */}

              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Painting Category
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <select
                  id="category"
                  name="category"
                  value={
                    formData.category
                  }
                  onChange={
                    handleChange
                  }
                  disabled={
                    categoriesLoading
                  }
                  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                >
                  <option value="">
                    {categoriesLoading
                      ? "Loading categories..."
                      : "Select painting category"}
                  </option>

                  {categories.map(
                    (category) => (
                      <option
                        key={
                          category._id
                        }
                        value={
                          category._id
                        }
                      >
                        {
                          category.title
                        }
                      </option>
                    )
                  )}
                </select>

                {!categoriesLoading &&
                  categories.length ===
                    0 && (
                    <p className="mt-2 text-xs text-amber-600">
                      First create a
                      category with type
                      painting.
                    </p>
                  )}
              </div>

              {/* Status */}

              <div>
                <label
                  htmlFor="status"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Status
                </label>

                <select
                  id="status"
                  name="status"
                  value={
                    formData.status
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="active">
                    Active
                  </option>

                  <option value="inactive">
                    Inactive
                  </option>
                </select>
              </div>

              {/* Price */}

              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Price (AED)
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center border-r border-gray-200 px-3 text-sm font-semibold text-gray-500">
                    AED
                  </span>

                  <input
                    id="price"
                    type="number"
                    name="price"
                    value={
                      formData.price
                    }
                    onChange={
                      handleChange
                    }
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="w-full rounded-lg border border-gray-200 py-3 pl-16 pr-4 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Stock */}

              <div>
                <label
                  htmlFor="stock"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Available Stock
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <input
                  id="stock"
                  type="number"
                  name="stock"
                  value={
                    formData.stock
                  }
                  onChange={
                    handleChange
                  }
                  min="0"
                  step="1"
                  placeholder="0"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Description */}

              <div className="md:col-span-2">
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Description
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={
                    formData.description
                  }
                  onChange={
                    handleChange
                  }
                  rows="7"
                  placeholder="Write painting description..."
                  className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <div className="mt-1 flex justify-between text-xs text-gray-400">
                  <span>
                    Minimum 10
                    characters
                  </span>

                  <span>
                    {
                      formData
                        .description
                        .length
                    }
                    /5000
                  </span>
                </div>
              </div>

              {/* Painting Image */}

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Painting Image
                  {!isEditMode && (
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  )}
                </label>

                <div className="grid grid-cols-1 gap-5 rounded-xl border border-gray-200 bg-gray-50 p-4 md:grid-cols-[220px_1fr] md:items-center">
                  <div className="relative flex h-52 w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-gray-300 bg-white">
                    {imagePreview ? (
                      <>
                        <img
                          src={
                            imagePreview
                          }
                          alt="Painting preview"
                          className="h-full w-full object-cover"
                        />

                        {imageFile && (
                          <button
                            type="button"
                            onClick={
                              handleRemoveImage
                            }
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700"
                            title="Remove selected image"
                          >
                            ×
                          </button>
                        )}
                      </>
                    ) : (
                      <div className="text-center">
                        <svg
                          className="mx-auto mb-2 h-10 w-10 text-gray-300"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" />
                        </svg>

                        <p className="text-sm text-gray-400">
                          No image
                          selected
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="mb-3 text-sm font-medium text-gray-700">
                      Upload painting
                      product image
                    </p>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={
                        handleImageChange
                      }
                      className="block w-full cursor-pointer text-sm text-gray-500 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:font-semibold file:text-blue-600 hover:file:bg-blue-100"
                    />

                    <p className="mt-3 text-xs leading-5 text-gray-400">
                      Allowed formats:
                      JPG, PNG and WEBP.
                      Maximum file size:
                      5MB.
                    </p>

                    {isEditMode && (
                      <p className="mt-1 text-xs text-blue-500">
                        Leave image empty
                        to keep the current
                        painting image.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Featured */}

              <div className="md:col-span-2">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4 transition hover:bg-gray-50">
                  <input
                    type="checkbox"
                    name="featured"
                    checked={
                      formData.featured
                    }
                    onChange={
                      handleChange
                    }
                    className="mt-0.5 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />

                  <div>
                    <span className="block text-sm font-semibold text-gray-700">
                      Featured Painting
                    </span>

                    <span className="mt-1 block text-xs text-gray-400">
                      Enable this option
                      to show this painting
                      in the featured
                      products section.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Form Footer */}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row md:px-8">
            <button
              type="button"
              onClick={() =>
                navigate("/paintings")
              }
              disabled={
                paintingMutation.isPending
              }
              className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                paintingMutation.isPending ||
                categoriesLoading ||
                categories.length === 0
              }
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {paintingMutation.isPending && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}

              {paintingMutation.isPending
                ? "Saving..."
                : isEditMode
                  ? "Update Painting"
                  : "Create Painting"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaintingForm;