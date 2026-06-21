
import api from "../lib/api";
/*
|--------------------------------------------------------------------------
| Get Payment Summary
|--------------------------------------------------------------------------
*/
export const fetchPaymentSummary =
  async () => {
    const response = await api.get(
      "/payment/stats/summary"
    );

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| Get All Payments
|--------------------------------------------------------------------------
*/
export const fetchPayments = async ({
  page = 1,
  limit = 10,
  status = "",
  paymentMethod = "",
  search = "",
}) => {
  const response = await api.get(
    "/payment",
    {
      params: {
        page,
        limit,

        status:
          status || undefined,

        paymentMethod:
          paymentMethod || undefined,

        search:
          search || undefined,
      },
    }
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| Get Single Payment
|--------------------------------------------------------------------------
*/
export const fetchPaymentById =
  async (paymentId) => {
    const response = await api.get(
      `/payment/${paymentId}`
    );

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| Approve Payment
|--------------------------------------------------------------------------
*/
export const approvePayment = async ({
  paymentId,
  adminNote = "",
}) => {
  const response = await api.post(
    `/payment/${paymentId}/approve`,
    {
      adminNote,
    }
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| Reject Payment
|--------------------------------------------------------------------------
*/
export const rejectPayment = async ({
  paymentId,
  rejectionReason,
  adminNote = "",
}) => {
  const response = await api.post(
    `/payment/${paymentId}/reject`,
    {
      rejectionReason,
      adminNote,
    }
  );

  return response.data;
};