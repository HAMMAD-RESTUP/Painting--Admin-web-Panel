import api from "../lib/api";

/*
|--------------------------------------------------------------------------
| Fetch Order Summary
|--------------------------------------------------------------------------
| GET /api/v1/admin/order/stats/summary
*/

export const fetchOrderSummary =
  async () => {
    const response =
      await api.get(
        "/order/stats/summary"
      );

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| Fetch Painting Orders
|--------------------------------------------------------------------------
| GET /api/v1/admin/order
*/

export const fetchOrders = async ({
  page = 1,
  limit = 10,
  search = "",
  paymentStatus = "",
  orderStatus = "",
  paymentMethod = "",
}) => {
  const response = await api.get(
    "/order",
    {
      params: {
        page,
        limit,

        search:
          search || undefined,

        paymentStatus:
          paymentStatus ||
          undefined,

        orderStatus:
          orderStatus ||
          undefined,

        paymentMethod:
          paymentMethod ||
          undefined,
      },
    }
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| Fetch Single Painting Order
|--------------------------------------------------------------------------
| GET /api/v1/admin/order/:orderId
*/

export const fetchOrderById =
  async (orderId) => {
    if (!orderId) {
      throw new Error(
        "Order ID is required."
      );
    }

    const response =
      await api.get(
        `/order/${orderId}`
      );

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| Update Payment Status
|--------------------------------------------------------------------------
| PATCH /api/v1/admin/order/:orderId/payment-status
*/

export const updateOrderPaymentStatus =
  async ({
    orderId,
    paymentStatus,
  }) => {
    try {
      const response =
        await api.patch(
          `/order/${orderId}/payment-status`,
          {
            paymentStatus,
          }
        );

      return response.data;
    } catch (error) {
      console.error(
        "Payment status request failed:",
        {
          url:
            `/order/${orderId}/payment-status`,

          status:
            error?.response?.status,

          response:
            error?.response?.data,

          message:
            error?.message,
        }
      );

      throw error;
    }
  };

/*
|--------------------------------------------------------------------------
| Update Order Status
|--------------------------------------------------------------------------
| PATCH /api/v1/admin/order/:orderId/status
*/

export const updateOrderStatus =
  async ({
    orderId,
    orderStatus,
    shippingCarrier,
    trackingNumber,
    trackingUrl,
    adminNote,
  }) => {
    if (!orderId) {
      throw new Error(
        "Order ID is required."
      );
    }

    if (!orderStatus) {
      throw new Error(
        "Order status is required."
      );
    }

    const response =
      await api.patch(
        `/order/${orderId}/status`,
        {
          orderStatus,

          shippingCarrier:
            shippingCarrier ||
            undefined,

          trackingNumber:
            trackingNumber ||
            undefined,

          trackingUrl:
            trackingUrl ||
            undefined,

          adminNote:
            adminNote ||
            undefined,
        }
      );

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| Update Shipping Details
|--------------------------------------------------------------------------
| PATCH /api/v1/admin/order/:orderId/shipping
*/

export const updateOrderShipping =
  async ({
    orderId,
    shippingCarrier,
    trackingNumber,
    trackingUrl,
    adminNote,
  }) => {
    if (!orderId) {
      throw new Error(
        "Order ID is required."
      );
    }

    const response =
      await api.patch(
        `/order/${orderId}/shipping`,
        {
          shippingCarrier:
            shippingCarrier ||
            undefined,

          trackingNumber:
            trackingNumber ||
            undefined,

          trackingUrl:
            trackingUrl ||
            undefined,

          adminNote:
            adminNote ||
            undefined,
        }
      );

    return response.data;
  };