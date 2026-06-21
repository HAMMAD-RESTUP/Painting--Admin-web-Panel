import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import axios from "axios";

const API_BASE_URL = "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const CourseVideo = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const courseIdFromUrl =
    searchParams.get("courseId") || "";

  const [courses, setCourses] = useState([]);
  const [videos, setVideos] = useState([]);

  const [selectedCourseId, setSelectedCourseId] =
    useState(courseIdFromUrl);

  const [searchText, setSearchText] = useState("");

  const [loadingCourses, setLoadingCourses] =
    useState(false);

  const [loadingVideos, setLoadingVideos] =
    useState(false);

  const [deletingId, setDeletingId] = useState("");

  const [error, setError] = useState("");

  const [success, setSuccess] = useState(
    location.state?.success || ""
  );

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

  const getCourseThumbnail = (course) => {
    if (course?.thumbnail?.url) {
      return course.thumbnail.url;
    }

    if (course?.image?.url) {
      return course.image.url;
    }

    if (typeof course?.image === "string") {
      return course.image;
    }

    return "";
  };

  const getPlaybackId = (video) => {
    return video?.mux?.playbackId || "";
  };

  const getMuxStatus = (video) => {
    return video?.mux?.status || "waiting";
  };

  const getVideoThumbnail = (video) => {
    const playbackId = getPlaybackId(video);

    if (!playbackId) {
      return "";
    }

    return `https://image.mux.com/${playbackId}/thumbnail.jpg?time=0`;
  };

  const getVideoPlaybackUrl = (video) => {
    const playbackId = getPlaybackId(video);

    if (!playbackId) {
      return "";
    }

    return `https://stream.mux.com/${playbackId}.m3u8`;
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

  const selectedCourse = useMemo(() => {
    return courses.find(
      (course) =>
        getCourseId(course) === selectedCourseId
    );
  }, [courses, selectedCourseId]);

  const filteredVideos = useMemo(() => {
    const search =
      searchText.trim().toLowerCase();

    return videos.filter((video) => {
      const title =
        video?.title?.toLowerCase() || "";

      const description =
        video?.description?.toLowerCase() || "";

      const status =
        video?.status?.toLowerCase() || "";

      const muxStatus =
        getMuxStatus(video).toLowerCase();

      return (
        !search ||
        title.includes(search) ||
        description.includes(search) ||
        status.includes(search) ||
        muxStatus.includes(search)
      );
    });
  }, [videos, searchText]);

  const publishedCount = useMemo(() => {
    return videos.filter(
      (video) => video?.status === "Published"
    ).length;
  }, [videos]);

  const draftCount = useMemo(() => {
    return videos.filter(
      (video) => video?.status === "Draft"
    ).length;
  }, [videos]);

  const hiddenCount = useMemo(() => {
    return videos.filter(
      (video) => video?.status === "Hidden"
    ).length;
  }, [videos]);

  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      setError("");

      const response = await api.get(
        "/api/v1/admin/course/get-all"
      );

      const result = extractArray(response.data);

      setCourses(result);

      if (result.length === 0) {
        setSelectedCourseId("");
        setVideos([]);
        return;
      }

      const selectedCourseExists = result.some(
        (course) =>
          getCourseId(course) === selectedCourseId
      );

      if (
        !selectedCourseId ||
        !selectedCourseExists
      ) {
        const firstCourseId = getCourseId(
          result[0]
        );

        setSelectedCourseId(firstCourseId);

        setSearchParams({
          courseId: firstCourseId,
        });
      }
    } catch (err) {
      console.log("Fetch courses error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.join(", ") ||
          err.message ||
          "Failed to load courses."
      );
    } finally {
      setLoadingCourses(false);
    }
  };

  const fetchVideosByCourse = async (
    courseId
  ) => {
    if (!courseId) {
      setVideos([]);
      return;
    }

    try {
      setLoadingVideos(true);
      setError("");

      const response = await api.get(
        `/api/v1/admin/lesson/get-by-course/${courseId}`
      );

      const result = extractArray(response.data);

      setVideos(result);
    } catch (err) {
      console.log("Fetch lessons error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.join(", ") ||
          err.message ||
          "Failed to load course videos."
      );
    } finally {
      setLoadingVideos(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      fetchVideosByCourse(selectedCourseId);
    } else {
      setVideos([]);
    }
  }, [selectedCourseId]);

  useEffect(() => {
    if (location.state?.success) {
      setSuccess(location.state.success);

      navigate(
        `${location.pathname}${location.search}`,
        {
          replace: true,
          state: {},
        }
      );
    }
  }, [
    location.pathname,
    location.search,
    location.state,
    navigate,
  ]);

  const handleCourseChange = (event) => {
    const courseId = event.target.value;

    setSelectedCourseId(courseId);
    setSearchText("");
    setError("");
    setSuccess("");

    if (courseId) {
      setSearchParams({
        courseId,
      });
    } else {
      setSearchParams({});
    }
  };

  const handleAddVideo = () => {
    if (!selectedCourseId) {
      setError(
        "Please select a course first."
      );
      return;
    }

    navigate(
      `/CourseVideos/add?courseId=${selectedCourseId}`
    );
  };

  const handleEditVideo = (video) => {
    const videoId = getVideoId(video);

    if (!videoId) {
      setError("Video id not found.");
      return;
    }

    if (!selectedCourseId) {
      setError("Course id not found.");
      return;
    }

    navigate(
      `/CourseVideos/edit/${videoId}?courseId=${selectedCourseId}`,
      {
        state: {
          video,
        },
      }
    );
  };

  const handleDelete = async (video) => {
    const videoId = getVideoId(video);

    if (!videoId) {
      setError("Video id not found.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${video.title}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(videoId);
      setError("");
      setSuccess("");

      await api.delete(
        `/api/v1/admin/lesson/delete/${videoId}`
      );

      setVideos((previousVideos) =>
        previousVideos.filter(
          (item) =>
            getVideoId(item) !== videoId
        )
      );

      setSuccess(
        "Video deleted successfully."
      );
    } catch (err) {
      console.log("Delete lesson error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.join(", ") ||
          err.message ||
          "Failed to delete video."
      );
    } finally {
      setDeletingId("");
    }
  };

  const handlePreview = (video) => {
    const playbackUrl =
      getVideoPlaybackUrl(video);

    if (!playbackUrl) {
      setSuccess("");

      setError(
        "Video is not ready yet. Wait for Mux processing to complete."
      );

      return;
    }

    window.open(
      playbackUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 font-sans text-gray-800 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Course Videos / Lectures
            </h1>

            <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
              <span>Home</span>
              <span>&gt;</span>

              <span className="font-medium text-blue-600">
                Course Videos
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddVideo}
            disabled={!selectedCourseId}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Add New Video
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Course Selection */}
        <section className="mb-6 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end">
            <div className="w-full lg:w-72">
              <label
                htmlFor="course-selection"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400"
              >
                Select Course
              </label>

              <select
                id="course-selection"
                value={selectedCourseId}
                onChange={handleCourseChange}
                disabled={
                  loadingCourses ||
                  courses.length === 0
                }
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
              >
                {loadingCourses ? (
                  <option value="">
                    Loading courses...
                  </option>
                ) : courses.length === 0 ? (
                  <option value="">
                    No courses found
                  </option>
                ) : (
                  courses.map((course) => {
                    const courseId =
                      getCourseId(course);

                    return (
                      <option
                        key={courseId}
                        value={courseId}
                      >
                        {getCourseTitle(course)}
                      </option>
                    );
                  })
                )}
              </select>
            </div>

            <div className="flex flex-1 items-center gap-4 rounded-xl border border-gray-100 bg-gray-50 p-3">
              {getCourseThumbnail(
                selectedCourse
              ) ? (
                <img
                  src={getCourseThumbnail(
                    selectedCourse
                  )}
                  alt={getCourseTitle(
                    selectedCourse
                  )}
                  className="h-14 w-14 rounded-lg object-cover"
                />
              ) : (
                <div className="h-14 w-14 shrink-0 rounded-lg bg-gray-200" />
              )}

              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold text-gray-800">
                  {selectedCourse
                    ? getCourseTitle(
                        selectedCourse
                      )
                    : "No course selected"}
                </h2>

                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                  <span>
                    {videos.length} videos
                  </span>

                  <span>•</span>

                  <span className="font-semibold text-gray-700">
                    {formatPrice(
                      selectedCourse?.price
                    )}
                  </span>

                  {selectedCourse && (
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        selectedCourse?.draft
                          ? "bg-amber-50 text-amber-600"
                          : "bg-green-50 text-green-600"
                      }`}
                    >
                      {selectedCourse?.draft
                        ? "Draft Course"
                        : "Published Course"}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <VideoStatCard
            title="Total Videos"
            value={videos.length}
            subtitle="All Videos"
            type="total"
          />

          <VideoStatCard
            title="Published"
            value={publishedCount}
            subtitle="Published Videos"
            type="published"
          />

          <VideoStatCard
            title="Draft"
            value={draftCount}
            subtitle="Draft Videos"
            type="draft"
          />

          <VideoStatCard
            title="Hidden"
            value={hiddenCount}
            subtitle="Hidden Videos"
            type="hidden"
          />
        </div>

        {/* Search */}
        <div className="mb-4 flex flex-col items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">
          <div className="text-sm font-medium text-gray-600">
            {selectedCourse
              ? `${getCourseTitle(
                  selectedCourse
                )} videos`
              : "Select a course"}
          </div>

          <div className="relative w-full sm:w-72">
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
                setSearchText(
                  event.target.value
                )
              }
              placeholder="Search videos..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Videos Table */}
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-6 py-4">
                    #
                  </th>

                  <th className="px-6 py-4">
                    Thumbnail
                  </th>

                  <th className="px-6 py-4">
                    Title
                  </th>

                  <th className="px-6 py-4">
                    Duration
                  </th>

                  <th className="px-6 py-4">
                    Status
                  </th>

                  <th className="px-6 py-4">
                    Mux
                  </th>

                  <th className="px-6 py-4">
                    Preview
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
                {loadingVideos ? (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      Loading videos...
                    </td>
                  </tr>
                ) : filteredVideos.length ===
                  0 ? (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No videos found for this
                      course.
                    </td>
                  </tr>
                ) : (
                  filteredVideos.map(
                    (video, index) => {
                      const videoId =
                        getVideoId(video);

                      const thumbnail =
                        getVideoThumbnail(video);

                      const muxStatus =
                        getMuxStatus(video);

                      const isDeleting =
                        deletingId === videoId;

                      return (
                        <tr
                          key={
                            videoId || index
                          }
                          className="transition hover:bg-gray-50"
                        >
                          <td className="px-6 py-4 text-gray-400">
                            {video?.order ||
                              index + 1}
                          </td>

                          <td className="px-6 py-4">
                            {thumbnail ? (
                              <img
                                src={thumbnail}
                                alt={video.title}
                                className="h-12 w-20 rounded-lg border border-gray-100 object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-20 items-center justify-center rounded-lg border border-gray-200 bg-gray-100">
                                <svg
                                  className="h-5 w-5 text-gray-300"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M15.75 10.5l-4.5 3V7.5l4.5 3z"
                                  />
                                </svg>
                              </div>
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <p className="max-w-xs truncate font-semibold text-gray-800">
                              {video.title}
                            </p>

                            <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                              {video.description}
                            </p>
                          </td>

                          <td className="px-6 py-4 font-medium text-gray-600">
                            {video?.duration ||
                              "N/A"}
                          </td>

                          <td className="px-6 py-4">
                            <StatusBadge
                              status={
                                video?.status
                              }
                            />
                          </td>

                          <td className="px-6 py-4">
                            <MuxBadge
                              status={muxStatus}
                            />
                          </td>

                          <td className="px-6 py-4">
                            <button
                              type="button"
                              onClick={() =>
                                handlePreview(
                                  video
                                )
                              }
                              className="rounded-md border border-blue-200 px-2.5 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                            >
                              Preview
                            </button>
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-gray-500">
                            {formatDate(
                              video.createdAt
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleEditVideo(
                                    video
                                  )
                                }
                                className="rounded-md bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                                title="Edit video"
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
                                  handleDelete(
                                    video
                                  )
                                }
                                disabled={
                                  isDeleting
                                }
                                className="rounded-md bg-red-50 p-2 text-red-500 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                title="Delete video"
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
            Showing {filteredVideos.length} of{" "}
            {videos.length} videos
          </div>
        </div>
      </div>
    </div>
  );
};

const VideoStatCard = ({
  title,
  value,
  subtitle,
  type,
}) => {
  const styles = {
    total:
      "bg-purple-100 text-purple-600",

    published:
      "bg-green-100 text-green-600",

    draft:
      "bg-amber-100 text-amber-600",

    hidden:
      "bg-rose-100 text-rose-600",
  };

  return (
    <div className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-xl ${
          styles[type] || styles.total
        }`}
      >
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          strokeWidth="2.2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 10.5l-4.5 3V7.5l4.5 3z"
          />

          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z"
          />
        </svg>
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

const StatusBadge = ({
  status = "Draft",
}) => {
  const classes =
    status === "Published"
      ? "bg-green-50 text-green-600"
      : status === "Hidden"
        ? "bg-red-50 text-red-500"
        : "bg-amber-50 text-amber-600";

  return (
    <span
      className={`rounded px-2.5 py-1 text-xs font-medium ${classes}`}
    >
      {status}
    </span>
  );
};

const MuxBadge = ({
  status = "waiting",
}) => {
  const classes =
    status === "ready"
      ? "bg-green-50 text-green-600"
      : status === "errored"
        ? "bg-red-50 text-red-500"
        : "bg-blue-50 text-blue-600";

  return (
    <span
      className={`rounded px-2.5 py-1 text-xs font-medium ${classes}`}
    >
      {status}
    </span>
  );
};

export default CourseVideo;