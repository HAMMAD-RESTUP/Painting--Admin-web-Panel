import api from "../lib/api";

/*
|--------------------------------------------------------------------------
| Get Enrollment Summary
|--------------------------------------------------------------------------
*/
export const fetchCourseEnrollmentSummary =
  async () => {
    const response = await api.get(
      "/course-enrollment/stats/summary"
    );

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| Get All Enrollments
|--------------------------------------------------------------------------
*/
export const fetchCourseEnrollments =
  async ({
    page = 1,
    limit = 10,
    search = "",
    status = "",
  }) => {
    const response = await api.get(
      "/course-enrollment",
      {
        params: {
          page,
          limit,
          search:
            search || undefined,
          status:
            status || undefined,
        },
      }
    );

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| Get Single Enrollment
|--------------------------------------------------------------------------
*/
export const fetchCourseEnrollmentById =
  async (enrollmentId) => {
    const response = await api.get(
      `/course-enrollment/${enrollmentId}`
    );

    return response.data;
  };