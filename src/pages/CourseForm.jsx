import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import axios from "axios";

const API_BASE_URL = "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const initialFormState = {
  title: "",
  description: "",
  price: "",
  category: "",
  image: null,
  featured: false,
  draft: false,
};

const CourseForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState(
    initialFormState
  );

  const [imagePreview, setImagePreview] =
    useState("");

  const [loading, setLoading] =
    useState(isEditMode);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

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

  const getCourseId = (course) => {
    return course?._id || course?.id || "";
  };

  const getCategoryId = (course) => {
    if (!course?.category) {
      return "";
    }

    if (typeof course.category === "object") {
      return (
        course.category._id ||
        course.category.id ||
        ""
      );
    }

    return course.category;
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

  const fillCourseForm = (course) => {
    setFormData({
      title: course?.title || "",
      description: course?.description || "",

      price:
        course?.price === undefined ||
        course?.price === null
          ? ""
          : String(course.price),

      category: getCategoryId(course),

      image: null,

      featured: Boolean(course?.featured),

      draft: Boolean(course?.draft),
    });

    setImagePreview(getThumbnailUrl(course));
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

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load course categories."
      );
    }
  };

  const fetchCourseForEdit = async () => {
    if (!isEditMode) {
      setLoading(false);
      return;
    }

    const courseFromPreviousPage =
      location.state?.course;

    if (
      courseFromPreviousPage &&
      getCourseId(courseFromPreviousPage) === id
    ) {
      fillCourseForm(courseFromPreviousPage);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/api/v1/admin/course/get-all"
      );

      const courses = extractArray(response.data);

      const selectedCourse = courses.find(
        (course) => getCourseId(course) === id
      );

      if (!selectedCourse) {
        setError("Course not found.");
        return;
      }

      fillCourseForm(selectedCourse);
    } catch (err) {
      console.log("Course fetch error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load course details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchCourseForEdit();
  }, [id]);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const courseCategories = useMemo(() => {
    return categories.filter(
      (category) => category?.type === "course"
    );
  }, [categories]);

  const handleInputChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData((previousData) => ({
      ...previousData,

      [name]:
        type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        "Course thumbnail size must be less than 5 MB."
      );
      event.target.value = "";
      return;
    }

    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setError("");

    setFormData((previousData) => ({
      ...previousData,
      image: file,
    }));

    setImagePreview(URL.createObjectURL(file));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      return "Course title is required.";
    }

    if (formData.title.trim().length < 3) {
      return "Course title must be at least 3 characters.";
    }

    if (!formData.description.trim()) {
      return "Course description is required.";
    }

    if (
      formData.description.trim().length < 10
    ) {
      return "Description must be at least 10 characters.";
    }

    if (formData.price === "") {
      return "Course price is required.";
    }

    const numericPrice = Number(formData.price);

    if (
      Number.isNaN(numericPrice) ||
      numericPrice < 0
    ) {
      return "Price must be a valid number greater than or equal to 0.";
    }

    if (!formData.category) {
      return "Course category is required.";
    }

    if (!isEditMode && !formData.image) {
      return "Course thumbnail is required.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const data = new FormData();

      data.append(
        "title",
        formData.title.trim()
      );

      data.append(
        "description",
        formData.description.trim()
      );

      data.append(
        "price",
        formData.price
      );

      data.append(
        "category",
        formData.category
      );

      data.append(
        "featured",
        String(formData.featured)
      );

      data.append(
        "draft",
        String(formData.draft)
      );

      if (formData.image) {
        data.append("image", formData.image);
      }

      if (isEditMode) {
        await api.patch(
          `/api/v1/admin/course/update/${id}`,
          data
        );
      } else {
        await api.post(
          "/api/v1/admin/course/create",
          data
        );
      }

      navigate("/courses", {
        replace: true,
      });
    } catch (err) {
      console.log("Course submit error:", err);
      console.log(
        "Course response error:",
        err.response?.data
      );

      const errors = err.response?.data?.errors;

      setError(
        err.response?.data?.message ||
          (Array.isArray(errors)
            ? errors.join(", ")
            : "") ||
          err.message ||
          "Failed to save course."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-6xl rounded-xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
          Loading course details...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 text-gray-800 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode
                ? "Update Course"
                : "Add New Course"}
            </h1>

            <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
              <button
                type="button"
                onClick={() =>
                  navigate("/courses")
                }
                className="hover:text-blue-600"
              >
                Courses
              </button>

              <span>&gt;</span>

              <span className="font-medium text-blue-600">
                {isEditMode
                  ? "Edit Course"
                  : "Add Course"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/courses")}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition hover:bg-gray-50"
          >
            ← Back to Courses
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left Side */}
            <div className="space-y-6 lg:col-span-2">
              {/* Course Information */}
              <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Course Information
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Add the course title and detailed
                    description.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="course-title"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Course Title
                    </label>

                    <input
                      id="course-title"
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Enter course title"
                      className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="course-description"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Course Description
                    </label>

                    <textarea
                      id="course-description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe what students will learn from this course..."
                      rows={12}
                      className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {formData.description.length}{" "}
                      characters
                    </p>
                  </div>
                </div>
              </section>

              {/* Price and Category */}
              <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Pricing and Category
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Select the course category and enter
                    price in AED.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="course-price"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Price
                    </label>

                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-medium text-gray-400">
                        AED
                      </span>

                      <input
                        id="course-price"
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleInputChange}
                        placeholder="0"
                        min="0"
                        step="0.01"
                        className="w-full rounded-lg border border-gray-200 py-3 pl-14 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="course-category"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Course Category
                    </label>

                    <select
                      id="course-category"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="">
                        Select Category
                      </option>

                      {courseCategories.map(
                        (category) => {
                          const categoryId =
                            category._id ||
                            category.id;

                          return (
                            <option
                              key={categoryId}
                              value={categoryId}
                            >
                              {category.title ||
                                category.name}
                            </option>
                          );
                        }
                      )}
                    </select>

                    {courseCategories.length ===
                      0 && (
                      <p className="mt-1 text-xs text-red-500">
                        First create a category with
                        type course.
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </div>

            {/* Right Side */}
            <div className="space-y-6">
              {/* Thumbnail */}
              <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-5">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Course Thumbnail
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Upload a clear landscape course image.
                  </p>
                </div>

                <label
                  htmlFor="course-image"
                  className="block cursor-pointer rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-4 text-center transition hover:border-blue-300 hover:bg-blue-50"
                >
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Course thumbnail preview"
                      className="aspect-video w-full rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex aspect-video flex-col items-center justify-center">
                      <svg
                        className="mb-3 h-10 w-10 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M3 16.5V19a2 2 0 002 2h14a2 2 0 002-2v-2.5M16 8l-4-4m0 0L8 8m4-4v12"
                        />
                      </svg>

                      <p className="text-sm font-medium text-gray-600">
                        Click to upload thumbnail
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        JPG, PNG or WEBP — maximum 5 MB
                      </p>
                    </div>
                  )}

                  <input
                    id="course-image"
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                {imagePreview && (
                  <p className="mt-3 text-center text-xs text-gray-400">
                    Click the image to select another
                    file.
                  </p>
                )}
              </section>

              {/* Publishing Settings */}
              <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-5">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Publishing Settings
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Control how the course appears on the
                    website.
                  </p>
                </div>

                <div className="space-y-4">
                  <ToggleField
                    name="draft"
                    checked={formData.draft}
                    onChange={handleInputChange}
                    title="Save as Draft"
                    description="Draft course will not appear on the public website."
                  />

                  <ToggleField
                    name="featured"
                    checked={formData.featured}
                    onChange={handleInputChange}
                    title="Featured Course"
                    description="Show this course inside the featured courses section."
                  />
                </div>
              </section>

              {/* Submit Buttons */}
              <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    courseCategories.length === 0
                  }
                  className="w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? isEditMode
                      ? "Updating Course..."
                      : "Creating Course..."
                    : isEditMode
                    ? "Update Course"
                    : formData.draft
                    ? "Save Draft"
                    : "Publish Course"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/courses")
                  }
                  disabled={submitting}
                  className="mt-3 w-full rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
                >
                  Cancel
                </button>
              </section>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const ToggleField = ({
  name,
  checked,
  onChange,
  title,
  description,
}) => {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-gray-100 p-4 transition hover:bg-gray-50">
      <div>
        <p className="text-sm font-semibold text-gray-800">
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-gray-500">
          {description}
        </p>
      </div>

      <div className="relative mt-0.5 shrink-0">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />

        <div className="h-6 w-11 rounded-full bg-gray-200 transition peer-checked:bg-blue-600" />

        <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </div>
    </label>
  );
};

export default CourseForm;