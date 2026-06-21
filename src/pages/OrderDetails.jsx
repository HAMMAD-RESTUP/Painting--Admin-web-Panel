import {
  useQuery,
} from "@tanstack/react-query";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Package,
  CalendarDays,
} from "lucide-react";

import {
  fetchOrderById,
} from "../api/order.api.js";

const formatMoney = (
  amount,
  currency = "AED"
) => {
  return new Intl.NumberFormat(
    "en-AE",
    {
      style: "currency",
      currency,
    }
  ).format(
    Number(amount || 0)
  );
};

const formatDate = (
  date
) => {
  if (!date) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  ).format(
    new Date(date)
  );
};

const formatStatus = (
  status
) => {
  return status
    ? status
        .replaceAll("_", " ")
        .replace(
          /\b\w/g,
          (character) =>
            character.toUpperCase()
        )
    : "Unknown";
};

export default function OrderDetails() {
  const { orderId } =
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
      "admin-order",
      orderId,
    ],

    queryFn: () =>
      fetchOrderById(
        orderId
      ),

    enabled:
      Boolean(orderId),
  });

  const order =
    data?.data?.order;

  if (isLoading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Loading order...
      </div>
    );
  }

  if (
    isError ||
    !order
  ) {
    return (
      <div className="p-8">
        <button
          type="button"
          onClick={() =>
            navigate("/orders")
          }
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#5b4bff]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to orders
        </button>

        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-700">
          {error?.response?.data
            ?.message ||
            "Order not found."}
        </div>
      </div>
    );
  }

  const address =
    order.shippingAddress ||
    {};

  return (
    <div className="min-h-full bg-[#f8f8fb] p-4 sm:p-6 lg:p-8">
      <button
        type="button"
        onClick={() =>
          navigate("/orders")
        }
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-[#5b4bff]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to orders
      </button>

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#5b4bff]">
            Order
          </p>

          <h1 className="mt-1 text-2xl font-semibold text-gray-900 sm:text-3xl">
            {order.orderNumber}
          </h1>

          <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
            <CalendarDays className="h-4 w-4" />
            {formatDate(
              order.createdAt
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700">
            {formatStatus(
              order.orderStatus
            )}
          </span>

          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
            {formatStatus(
              order.paymentStatus
            )}
          </span>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Items */}
          <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                <Package className="h-5 w-5 text-[#5b4bff]" />
                Order Items
              </h2>
            </div>

            <div className="divide-y divide-gray-100">
              {order.items?.map(
                (item) => (
                  <div
                    key={
                      item._id
                    }
                    className="flex gap-4 p-5"
                  >
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                      {item.image
                        ?.url ? (
                        <img
                          src={
                            item
                              .image
                              .url
                          }
                          alt={
                            item.title
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Package className="h-6 w-6 text-gray-300" />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {
                            item.title
                          }
                        </p>

                        <p className="mt-1 text-sm capitalize text-gray-500">
                          {
                            item.itemType
                          }
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          Quantity:{" "}
                          {
                            item.quantity
                          }
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="font-semibold text-gray-900">
                          {formatMoney(
                            item.lineTotal,
                            order.currency
                          )}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {formatMoney(
                            item.unitPrice,
                            order.currency
                          )}{" "}
                          each
                        </p>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>

            <div className="border-t border-gray-100 bg-gray-50/60 p-5">
              <div className="ml-auto max-w-sm space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>
                    Subtotal
                  </span>

                  <span>
                    {formatMoney(
                      order.subtotal,
                      order.currency
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                  <span>
                    Shipping
                  </span>

                  <span>
                    {formatMoney(
                      order.shippingAmount,
                      order.currency
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                  <span>
                    Tax
                  </span>

                  <span>
                    {formatMoney(
                      order.taxAmount,
                      order.currency
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                  <span>
                    Discount
                  </span>

                  <span>
                    -
                    {formatMoney(
                      order.discountAmount,
                      order.currency
                    )}
                  </span>
                </div>

                <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-semibold text-gray-900">
                  <span>Total</span>

                  <span>
                    {formatMoney(
                      order.totalAmount,
                      order.currency
                    )}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          {/* Customer */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
              <User className="h-5 w-5 text-[#5b4bff]" />
              Customer
            </h2>

            <div className="space-y-3 text-sm">
              <p className="flex items-start gap-3 text-gray-700">
                <User className="mt-0.5 h-4 w-4 text-gray-400" />
                {order.customer
                  ?.fullName ||
                  "—"}
              </p>

              <p className="flex items-start gap-3 text-gray-700">
                <Mail className="mt-0.5 h-4 w-4 text-gray-400" />
                {order.customer
                  ?.email ||
                  "—"}
              </p>

              <p className="flex items-start gap-3 text-gray-700">
                <Phone className="mt-0.5 h-4 w-4 text-gray-400" />
                {order.customer
                  ?.phone ||
                  "—"}
              </p>
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
              <CreditCard className="h-5 w-5 text-[#5b4bff]" />
              Payment
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Method
                </span>

                <span className="text-right font-medium capitalize text-gray-800">
                  {order.paymentMethod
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

                <span className="text-right font-medium text-gray-800">
                  {formatStatus(
                    order.paymentStatus
                  )}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Reference
                </span>

                <span className="break-all text-right font-medium text-gray-800">
                  {order.paymentReference ||
                    "—"}
                </span>
              </div>
            </div>
          </section>

          {/* Address */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
              <MapPin className="h-5 w-5 text-[#5b4bff]" />
              Shipping Address
            </h2>

            {address.addressLine1 ? (
              <div className="space-y-1 text-sm leading-6 text-gray-600">
                <p>
                  {
                    address.addressLine1
                  }
                </p>

                {address.addressLine2 && (
                  <p>
                    {
                      address.addressLine2
                    }
                  </p>
                )}

                <p>
                  {[
                    address.city,
                    address.state,
                    address.postalCode,
                  ]
                    .filter(
                      Boolean
                    )
                    .join(
                      ", "
                    )}
                </p>

                <p>
                  {
                    address.country
                  }
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No shipping address
                required.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}