import { useQuery } from "@tanstack/react-query";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  GraduationCap,
  User,
  Mail,
  BookOpen,
  CalendarDays,
  CreditCard,
  Hash,
  CircleAlert,
  Loader2,
  CheckCircle2,
  Clock3,
  Image as ImageIcon,
} from "lucide-react";

import {
  fetchCourseEnrollmentById,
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

  const parsedDate =
    new Date(date);

  if (
    Number.isNaN(
      parsedDate.getTime()
    )
  ) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  ).format(parsedDate);
};

const formatMoney = (
  amount,
  currency = "AED"
) => {
  return new Intl.NumberFormat(
    "en-AE",
    {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }
  ).format(
    Number(amount || 0)
  );
};

const formatStatus = (
  status
) => {
  if (!status) {
    return "Unknown";
  }

  return String(status)
    .replaceAll("_", " ")
    .replace(
      /\b\w/g,
      (character) =>
        character.toUpperCase()
    );
};

const getStatusClass = (
  status
) => {
  const classes = {
    active:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    completed:
      "border-blue-200 bg-blue-50 text-blue-700",

    inactive:
      "border-gray-200 bg-gray-100 text-gray-700",

    cancelled:
      "border-red-200 bg-red-50 text-red-700",

    expired:
      "border-amber-200 bg-amber-50 text-amber-700",

    suspended:
      "border-red-200 bg-red-50 text-red-700",
  };

  return (
    classes[status] ||
    "border-gray-200 bg-gray-100 text-gray-700"
  );
};

const getProgress = (
  enrollment
) => {
  const progress =
    enrollment?.progressPercentage ??
    enrollment?.completionPercentage ??
    enrollment?.progress ??
    0;

  const number =
    Number(progress);

  if (
    !Number.isFinite(number)
  ) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      Math.round(number)
    )
  );
};

/*
|--------------------------------------------------------------------------
| Enrollment Details
|--------------------------------------------------------------------------
*/
export default function CourseEnrollmentDetails() {
  const { enrollmentId } =
    useParams();

  const navigate =
    useNavigate();

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: [
      "admin-course-enrollment",
      enrollmentId,
    ],

    queryFn: () =>
      fetchCourseEnrollmentById(
        enrollmentId
      ),

    enabled:
      Boolean(enrollmentId),
  });

  const enrollment =
    data?.data?.enrollment;

  if (isLoading) {
    return (
      <div className="flex min-h-[450px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#5b4bff]" />
      </div>
    );
  }

  if (
    isError ||
    !enrollment
  ) {
    return (
      <div className="p-8">
        <button
          type="button"
          onClick={() =>
            navigate(
              "/course-enrollments"
            )
          }
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#5b4bff]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to enrollments
        </button>

        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-700">
          <div className="flex items-center gap-2 font-medium">
            <CircleAlert className="h-5 w-5" />

            {error
              ?.response
              ?.data
              ?.message ||
              "Enrollment not found."}
          </div>
        </div>
      </div>
    );
  }

  const user =
    enrollment.user || {};

  const course =
    enrollment.course || {};

  const purchase =
    enrollment.purchase ||
    enrollment.coursePurchase ||
    enrollment.payment ||
    {};

  const progress =
    getProgress(enrollment);

  const completedLessons =
    enrollment.completedLessons
      ?.length ??
    enrollment.completedLessonsCount ??
    0;

  const totalLessons =
    enrollment.totalLessons ??
    course.totalLessons ??
    course.lessonCount ??
    0;

  const courseImage =
    course.thumbnail?.url ||
    course.image?.url ||
    enrollment.courseImage?.url ||
    null;

  return (
    <div className="min-h-full bg-[#f8f8fb] p-4 sm:p-6 lg:p-8">
      {/* Back */}
      <button
        type="button"
        onClick={() =>
          navigate(
            "/course-enrollments"
          )
        }
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-[#5b4bff]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to enrollments
      </button>

      {/* Header */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#5b4bff]">
            Course Enrollment
          </p>

          <h1 className="mt-1 text-2xl font-semibold text-gray-900 sm:text-3xl">
            {course.title ||
              "Enrollment Details"}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Student course access and
            purchase information.
          </p>
        </div>

        <span
          className={`inline-flex w-fit rounded-full border px-3 py-1.5 text-sm font-semibold ${getStatusClass(
            enrollment.status
          )}`}
        >
          {formatStatus(
            enrollment.status
          )}
        </span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* Left */}
        <div className="space-y-6">
          {/* Course */}
          <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                <BookOpen className="h-5 w-5 text-[#5b4bff]" />
                Course Information
              </h2>
            </div>

            <div className="flex flex-col gap-5 p-5 sm:flex-row">
              <div className="h-44 w-full flex-shrink-0 overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 sm:w-56">
                {courseImage ? (
                  <img
                    src={
                      courseImage
                    }
                    alt={
                      course.title ||
                      "Course"
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center">
                    <ImageIcon className="h-9 w-9 text-gray-300" />

                    <p className="mt-2 text-xs text-gray-400">
                      No course image
                    </p>
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-semibold text-gray-900">
                  {course.title ||
                    "Unknown course"}
                </h3>

                <p className="mt-3 line-clamp-4 text-sm leading-6 text-gray-500">
                  {course.description ||
                    "No course description available."}
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-gray-50 p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                      Course ID
                    </p>

                    <p className="mt-1 break-all text-sm font-medium text-gray-700">
                      {course._id ||
                        "—"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-gray-50 p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                      Course price
                    </p>

                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {formatMoney(
                        course.price ??
                          purchase.amount,
                        purchase.currency ||
                          "AED"
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Progress */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                <GraduationCap className="h-5 w-5 text-[#5b4bff]" />
                Learning Progress
              </h2>

              <span className="text-xl font-semibold text-[#5b4bff]">
                {progress}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#5b4bff] transition-all duration-500"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-gray-50 p-4">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />

                <p className="mt-3 text-2xl font-semibold text-gray-900">
                  {completedLessons}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Completed lessons
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <BookOpen className="h-5 w-5 text-blue-600" />

                <p className="mt-3 text-2xl font-semibold text-gray-900">
                  {totalLessons}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Total lessons
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <Clock3 className="h-5 w-5 text-amber-600" />

                <p className="mt-3 text-sm font-semibold text-gray-900">
                  {formatDate(
                    enrollment.lastAccessedAt ||
                      enrollment.updatedAt
                  )}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Last activity
                </p>
              </div>
            </div>
          </section>

          {/* Enrollment Timeline */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 font-semibold text-gray-900">
              <CalendarDays className="h-5 w-5 text-[#5b4bff]" />
              Enrollment Timeline
            </h2>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="mt-1 h-3 w-3 flex-shrink-0 rounded-full bg-emerald-500" />

                <div>
                  <p className="text-sm font-medium text-gray-800">
                    Enrollment activated
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {formatDate(
                      enrollment.enrolledAt ||
                        enrollment.activatedAt ||
                        enrollment.createdAt
                    )}
                  </p>
                </div>
              </div>

              <div className="ml-[5px] h-7 border-l border-dashed border-gray-200" />

              <div className="flex items-start gap-4">
                <div className="mt-1 h-3 w-3 flex-shrink-0 rounded-full bg-blue-500" />

                <div>
                  <p className="text-sm font-medium text-gray-800">
                    Last updated
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {formatDate(
                      enrollment.updatedAt
                    )}
                  </p>
                </div>
              </div>

              {enrollment.completedAt && (
                <>
                  <div className="ml-[5px] h-7 border-l border-dashed border-gray-200" />

                  <div className="flex items-start gap-4">
                    <div className="mt-1 h-3 w-3 flex-shrink-0 rounded-full bg-[#5b4bff]" />

                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        Course completed
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatDate(
                          enrollment.completedAt
                        )}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        {/* Right */}
        <div className="space-y-6">
          {/* Student */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
              <User className="h-5 w-5 text-[#5b4bff]" />
              Student
            </h2>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-4 w-4 text-gray-400" />

                <div>
                  <p className="text-xs text-gray-400">
                    Full name
                  </p>

                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {user.fullName ||
                      "—"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-gray-400" />

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">
                    Email address
                  </p>

                  <p className="mt-1 break-all text-sm font-medium text-gray-800">
                    {user.email ||
                      "—"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Hash className="mt-0.5 h-4 w-4 text-gray-400" />

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">
                    User ID
                  </p>

                  <p className="mt-1 break-all text-sm font-medium text-gray-800">
                    {user._id ||
                      "—"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Enrollment */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
              <GraduationCap className="h-5 w-5 text-[#5b4bff]" />
              Access Details
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Status
                </span>

                <span className="text-right font-semibold text-gray-800">
                  {formatStatus(
                    enrollment.status
                  )}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Enrolled
                </span>

                <span className="text-right font-medium text-gray-800">
                  {formatDate(
                    enrollment.enrolledAt ||
                      enrollment.activatedAt ||
                      enrollment.createdAt
                  )}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Expires
                </span>

                <span className="text-right font-medium text-gray-800">
                  {formatDate(
                    enrollment.expiresAt
                  )}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Enrollment ID
                </span>

                <span className="max-w-[190px] break-all text-right text-xs font-medium text-gray-800">
                  {enrollment._id}
                </span>
              </div>
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
              <CreditCard className="h-5 w-5 text-[#5b4bff]" />
              Payment
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Amount
                </span>

                <span className="font-semibold text-gray-900">
                  {formatMoney(
                    purchase.amount ||
                      course.price,
                    purchase.currency ||
                      "AED"
                  )}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Method
                </span>

                <span className="text-right font-medium capitalize text-gray-800">
                  {purchase.paymentMethod
                    ?.replaceAll(
                      "_",
                      " "
                    ) ||
                    enrollment.paymentMethod
                      ?.replaceAll(
                        "_",
                        " "
                      ) ||
                    "—"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Status
                </span>

                <span className="text-right font-medium capitalize text-gray-800">
                  {purchase.paymentStatus ||
                    enrollment.paymentStatus ||
                    "paid"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Reference
                </span>

                <span className="max-w-[190px] break-all text-right text-xs font-medium text-gray-800">
                  {purchase.transactionReference ||
                    purchase.providerPaymentId ||
                    purchase._id ||
                    "—"}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}