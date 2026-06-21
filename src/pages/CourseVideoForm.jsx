import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import axios from "axios";

const API_BASE_URL = "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const initialFormState = {
  course: "",
  title: "",
  description: "",
  duration: "",
  order: 1,
  status: "Draft",
  isPreview: false,
  playbackPolicy: "public",
  videoFile: null,
};

const CourseVideoForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const [searchParams] = useSearchParams();

  const isEditMode = Boolean(id);

  const courseIdFromUrl =
    searchParams.get("courseId") || "";

  const [courses, setCourses] = useState([]);

  const [formData, setFormData] = useState({
    ...initialFormState,
    course: courseIdFromUrl,
  });

  const [loading, setLoading] =
    useState(isEditMode);

  const [submitting, setSubmitting] =
    useState(false);

  const [uploadingVideo, setUploadingVideo] =
    useState(false);

  const [uploadProgress, setUploadProgress] =
    useState(0);

  const [error, setError] = useState("");

  const extractArray = (payload) => {
    if (Array.isArray(payload?.data)) {
      return payload.data;
    }

    if (Array.isArray(payload?.courses)) {
      return payload.courses;
    }

    if (Array.isArray(payload?.lessons)) {
      return payload.lessons;
    }

    if (Array.isArray(payload?.data?.courses)) {
      return payload.data.courses;
    }

    if (Array.isArray(payload?.data?.lessons)) {
      return payload.data.lessons;
    }

    if (Array.isArray(payload)) {
      return payload;
    }

    return [];
  };

  const extractLessonPayload = (payload) => {
    const data = payload?.data || payload;

    return {
      lesson:
        data?.lesson ||
        data?.data?.lesson ||
        data?.createdLesson ||
        data?.updatedLesson ||
        data,

      uploadUrl:
        data?.uploadUrl ||
        data?.data?.uploadUrl ||
        "",
    };
  };

  const getCourseId = (course) => {
    return course?._id || course?.id || "";
  };

  const getVideoId = (video) => {
    return video?._id || video?.id || "";
  };

  const getCourseTitle = (course) => {
    return (
      course?.title ||
      course?.name ||
      "Untitled Course"
    );
  };

  const selectedCourse = useMemo(() => {
    return courses.find(
      (course) =>
        getCourseId(course) === formData.course
    );
  }, [courses, formData.course]);

  const fillVideoForm = (video) => {
    let videoCourseId = "";

    if (typeof video?.course === "object") {
      videoCourseId =
        video.course?._id ||
        video.course?.id ||
        "";
    } else {
      videoCourseId = video?.course || "";
    }

    setFormData({
      course:
        courseIdFromUrl ||
        videoCourseId ||
        "",

      title: video?.title || "",

      description:
        video?.description || "",

      duration:
        video?.duration || "",

      order:
        video?.order || 1,

      status:
        video?.status || "Draft",

      isPreview:
        Boolean(video?.isPreview),

      playbackPolicy:
        video?.mux?.playbackPolicy ||
        video?.playbackPolicy ||
        "public",

      videoFile: null,
    });
  };

  const fetchCourses = async () => {
    try {
      setError("");

      const response = await api.get(
        "/api/v1/admin/course/get-all"
      );

      const result = extractArray(
        response.data
      );

      setCourses(result);

      if (
        !isEditMode &&
        !courseIdFromUrl &&
        !formData.course &&
        result.length > 0
      ) {
        setFormData((previousData) => ({
          ...previousData,
          course: getCourseId(result[0]),
        }));
      }
    } catch (err) {
      console.log(
        "Fetch courses error:",
        err
      );

      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.join(
            ", "
          ) ||
          err.message ||
          "Failed to load courses."
      );
    }
  };

  const fetchVideoForEdit = async () => {
    if (!isEditMode) {
      setLoading(false);
      return;
    }

    const videoFromPreviousPage =
      location.state?.video;

    if (
      videoFromPreviousPage &&
      getVideoId(videoFromPreviousPage) === id
    ) {
      fillVideoForm(
        videoFromPreviousPage
      );

      setLoading(false);
      return;
    }

    if (!courseIdFromUrl) {
      setError(
        "Course id is missing. Open this edit page from the Course Videos list."
      );

      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/api/v1/admin/lesson/get-by-course/${courseIdFromUrl}`
      );

      const lessons = extractArray(
        response.data
      );

      const selectedVideo = lessons.find(
        (video) => getVideoId(video) === id
      );

      if (!selectedVideo) {
        setError("Video not found.");
        return;
      }

      fillVideoForm(selectedVideo);
    } catch (err) {
      console.log(
        "Fetch video error:",
        err
      );

      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.join(
            ", "
          ) ||
          err.message ||
          "Failed to load video details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
    fetchVideoForEdit();
  }, [id]);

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
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  const handleVideoFileChange = (
    event
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      setFormData((previousData) => ({
        ...previousData,
        videoFile: null,
      }));

      return;
    }

    if (!file.type.startsWith("video/")) {
      setError(
        "Please select a valid video file."
      );

      event.target.value = "";
      return;
    }

    setError("");
    setUploadProgress(0);

    setFormData((previousData) => ({
      ...previousData,
      videoFile: file,
    }));
  };

  const formatFileSize = (bytes) => {
    if (!bytes) {
      return "0 MB";
    }

    const megabytes =
      bytes / (1024 * 1024);

    return `${megabytes.toFixed(2)} MB`;
  };

  const validateForm = () => {
    if (!formData.course) {
      return "Course is required.";
    }

    if (!formData.title.trim()) {
      return "Video title is required.";
    }

    if (
      formData.title.trim().length < 3
    ) {
      return "Video title must be at least 3 characters.";
    }

    if (
      formData.title.trim().length > 150
    ) {
      return "Video title cannot exceed 150 characters.";
    }

    if (!formData.description.trim()) {
      return "Video description is required.";
    }

    if (
      formData.description.trim().length <
      10
    ) {
      return "Video description must be at least 10 characters.";
    }

    const numericOrder = Number(
      formData.order
    );

    if (
      Number.isNaN(numericOrder) ||
      numericOrder < 1
    ) {
      return "Video order must be at least 1.";
    }

    if (
      ![
        "Published",
        "Draft",
        "Hidden",
      ].includes(formData.status)
    ) {
      return "Invalid video status.";
    }

    if (
      !["public", "signed"].includes(
        formData.playbackPolicy
      )
    ) {
      return "Invalid playback policy.";
    }

    if (
      !isEditMode &&
      !formData.videoFile
    ) {
      return "Video file is required.";
    }

    return "";
  };

  const uploadVideoToMux = (
    uploadUrl,
    videoFile
  ) => {
    return new Promise(
      (resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open(
          "PUT",
          uploadUrl,
          true
        );

        xhr.setRequestHeader(
          "Content-Type",
          videoFile.type ||
            "video/mp4"
        );

        xhr.upload.onprogress = (
          event
        ) => {
          if (!event.lengthComputable) {
            return;
          }

          const progress = Math.round(
            (event.loaded / event.total) *
              100
          );

          setUploadProgress(progress);
        };

        xhr.onload = () => {
          if (
            xhr.status >= 200 &&
            xhr.status < 300
          ) {
            setUploadProgress(100);
            resolve();
          } else {
            reject(
              new Error(
                `Mux upload failed with status ${xhr.status}.`
              )
            );
          }
        };

        xhr.onerror = () => {
          reject(
            new Error(
              "Mux upload failed due to a network error."
            )
          );
        };

        xhr.onabort = () => {
          reject(
            new Error(
              "Mux upload was cancelled."
            )
          );
        };

        xhr.send(videoFile);
      }
    );
  };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    const validationError =
      validateForm();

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
      setUploadingVideo(false);
      setUploadProgress(0);
      setError("");

      const payload = {
        title:
          formData.title.trim(),

        description:
          formData.description.trim(),

        duration:
          formData.duration.trim(),

        order:
          Number(formData.order),

        status:
          formData.status,

        isPreview:
          Boolean(formData.isPreview),

        playbackPolicy:
          formData.playbackPolicy,
      };

      if (isEditMode) {
        await api.patch(
          `/api/v1/admin/lesson/update/${id}`,
          payload
        );

        navigate(
          `/CourseVideos?courseId=${formData.course}`,
          {
            replace: true,

            state: {
              success:
                "Video updated successfully.",
            },
          }
        );

        return;
      }

      payload.course =
        formData.course;

      const response = await api.post(
        "/api/v1/admin/lesson/create",
        payload
      );

      const { uploadUrl } =
        extractLessonPayload(
          response.data
        );

      if (!uploadUrl) {
        throw new Error(
          "Mux upload URL was not returned by the backend."
        );
      }

      setUploadingVideo(true);

      await uploadVideoToMux(
        uploadUrl,
        formData.videoFile
      );

      navigate(
        `/CourseVideos?courseId=${formData.course}`,
        {
          replace: true,

          state: {
            success:
              "Video uploaded successfully. Mux is processing the video and its status will become ready after processing.",
          },
        }
      );
    } catch (err) {
      console.log(
        "Submit lesson error:",
        err
      );

      console.log(
        "Submit lesson response:",
        err.response?.data
      );

      const responseErrors =
        err.response?.data?.errors;

      setError(
        err.response?.data?.message ||
          (Array.isArray(
            responseErrors
          )
            ? responseErrors.join(", ")
            : "") ||
          err.message ||
          "Failed to save video."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } finally {
      setSubmitting(false);
      setUploadingVideo(false);
    }
  };

  const handleCancel = () => {
    const selectedCourseId =
      formData.course ||
      courseIdFromUrl;

    if (selectedCourseId) {
      navigate(
        `/CourseVideos?courseId=${selectedCourseId}`
      );

      return;
    }

    navigate("/CourseVideos");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-6xl rounded-xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm">
          Loading video details...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 font-sans text-gray-800 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode
                ? "Update Course Video"
                : "Add Course Video"}
            </h1>

            <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
              <button
                type="button"
                onClick={handleCancel}
                className="hover:text-blue-600"
              >
                Course Videos
              </button>

              <span>&gt;</span>

              <span className="font-medium text-blue-600">
                {isEditMode
                  ? "Edit Video"
                  : "Add Video"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCancel}
            disabled={
              submitting ||
              uploadingVideo
            }
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            ← Back to Videos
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
              {/* Video Information */}
              <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Video Information
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Add the lesson title,
                    description, duration and
                    position.
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Course */}
                  <div>
                    <label
                      htmlFor="video-course"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Course
                    </label>

                    <select
                      id="video-course"
                      name="course"
                      value={
                        formData.course
                      }
                      onChange={
                        handleInputChange
                      }
                      disabled={isEditMode}
                      className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                    >
                      <option value="">
                        Select Course
                      </option>

                      {courses.map(
                        (course) => {
                          const courseId =
                            getCourseId(
                              course
                            );

                          return (
                            <option
                              key={
                                courseId
                              }
                              value={
                                courseId
                              }
                            >
                              {getCourseTitle(
                                course
                              )}
                            </option>
                          );
                        }
                      )}
                    </select>

                    {courses.length === 0 && (
                      <p className="mt-1 text-xs text-red-500">
                        Create a course before
                        adding videos.
                      </p>
                    )}
                  </div>

                  {/* Video Title */}
                  <div>
                    <label
                      htmlFor="video-title"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Video Title
                    </label>

                    <input
                      id="video-title"
                      type="text"
                      name="title"
                      value={
                        formData.title
                      }
                      onChange={
                        handleInputChange
                      }
                      placeholder="For example: Introduction to Arabic Calligraphy"
                      maxLength={150}
                      className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {
                        formData.title
                          .length
                      }
                      /150 characters
                    </p>
                  </div>

                  {/* Description */}
                  <div>
                    <label
                      htmlFor="video-description"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Video Description
                    </label>

                    <textarea
                      id="video-description"
                      name="description"
                      value={
                        formData.description
                      }
                      onChange={
                        handleInputChange
                      }
                      placeholder="Explain what the student will learn in this video..."
                      rows={10}
                      className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {
                        formData
                          .description
                          .length
                      }{" "}
                      characters
                    </p>
                  </div>

                  {/* Duration and Order */}
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor="video-duration"
                        className="mb-1.5 block text-sm font-medium text-gray-700"
                      >
                        Duration
                      </label>

                      <input
                        id="video-duration"
                        type="text"
                        name="duration"
                        value={
                          formData.duration
                        }
                        onChange={
                          handleInputChange
                        }
                        placeholder="12:45"
                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />

                      <p className="mt-1 text-xs text-gray-400">
                        Add Video Time Duration
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="video-order"
                        className="mb-1.5 block text-sm font-medium text-gray-700"
                      >
                        Video Order
                      </label>

                      <input
                        id="video-order"
                        type="number"
                        name="order"
                        value={
                          formData.order
                        }
                        onChange={
                          handleInputChange
                        }
                        min="1"
                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />

                      <p className="mt-1 text-xs text-gray-400">
                        Defines the lesson position
                        inside the course.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Video Upload */}
              {!isEditMode && (
                <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Upload Video
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      The video will upload
                      directly to Mux.
                    </p>
                  </div>

                  <label
                    htmlFor="video-file"
                    className="block cursor-pointer rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-8 text-center transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    <svg
                      className="mx-auto mb-3 h-12 w-12 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>

                    <p className="text-sm font-semibold text-gray-700">
                      Click to select a video
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      MP4, MOV, WEBM or another
                      supported video format
                    </p>

                    {formData.videoFile && (
                      <div className="mt-5 rounded-lg border border-green-100 bg-green-50 px-4 py-3 text-left">
                        <p className="truncate text-sm font-semibold text-green-700">
                          {
                            formData
                              .videoFile
                              .name
                          }
                        </p>

                        <p className="mt-1 text-xs text-green-600">
                          {formatFileSize(
                            formData
                              .videoFile
                              .size
                          )}
                        </p>
                      </div>
                    )}

                    <input
                      id="video-file"
                      type="file"
                      name="videoFile"
                      accept="video/*"
                      onChange={
                        handleVideoFileChange
                      }
                      className="hidden"
                    />
                  </label>

                  {uploadingVideo && (
                    <div className="mt-5">
                      <div className="mb-2 flex items-center justify-between text-xs font-medium text-gray-600">
                        <span>
                          Uploading to Mux
                        </span>

                        <span>
                          {uploadProgress}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                        <div
                          className="h-full rounded-full bg-blue-600 transition-all duration-300"
                          style={{
                            width: `${uploadProgress}%`,
                          }}
                        />
                      </div>

                      <p className="mt-2 text-xs text-gray-400">
                        Do not close or refresh
                        this page during upload.
                      </p>
                    </div>
                  )}
                </section>
              )}
            </div>

            {/* Right Side */}
            <div className="space-y-6">
              {/* Selected Course */}
              <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900">
                  Selected Course
                </h2>

                <div className="mt-4 rounded-lg border border-gray-100 bg-gray-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                    Course
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {selectedCourse
                      ? getCourseTitle(
                          selectedCourse
                        )
                      : "No course selected"}
                  </p>
                </div>
              </section>

              {/* Publishing Settings */}
              <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-5">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Publishing Settings
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Control video visibility
                    and playback access.
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Status */}
                  <div>
                    <label
                      htmlFor="video-status"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Status
                    </label>

                    <select
                      id="video-status"
                      name="status"
                      value={
                        formData.status
                      }
                      onChange={
                        handleInputChange
                      }
                      className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="Published">
                        Published
                      </option>

                      <option value="Draft">
                        Draft
                      </option>

                      <option value="Hidden">
                        Hidden
                      </option>
                    </select>
                  </div>

                  {/* Playback Policy */}
                  <div>
                    <label
                      htmlFor="playback-policy"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Playback Policy
                    </label>

                    <select
                      id="playback-policy"
                      name="playbackPolicy"
                      value={
                        formData.playbackPolicy
                      }
                      onChange={
                        handleInputChange
                      }
                      disabled={isEditMode}
                      className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                    >
                      <option value="public">
                        Public
                      </option>

                      <option value="signed">
                        Signed
                      </option>
                    </select>

                    {isEditMode && (
                      <p className="mt-1 text-xs text-gray-400">
                        Playback policy cannot
                        be changed after upload
                        with the current API.
                      </p>
                    )}
                  </div>

                  {/* Free Preview */}
                  <ToggleField
                    name="isPreview"
                    checked={
                      formData.isPreview
                    }
                    onChange={
                      handleInputChange
                    }
                    title="Free Preview"
                    description="Allow users to watch this lesson before buying the course."
                  />
                </div>
              </section>

              {/* Save Buttons */}
              <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    uploadingVideo ||
                    courses.length === 0
                  }
                  className="w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {uploadingVideo
                    ? `Uploading ${uploadProgress}%`
                    : submitting
                      ? isEditMode
                        ? "Updating Video..."
                        : "Creating Lesson..."
                      : isEditMode
                        ? "Update Video"
                        : "Save & Upload Video"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={
                    submitting ||
                    uploadingVideo
                  }
                  className="mt-3 w-full rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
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

export default CourseVideoForm;