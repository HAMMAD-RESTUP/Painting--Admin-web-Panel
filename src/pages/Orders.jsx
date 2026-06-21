import {
  useState,
} from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  useNavigate,
} from "react-router-dom";

import {
  AlertCircle,
  Banknote,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Eye,
  Filter,
  Image as ImageIcon,
  LoaderCircle,
  PackageCheck,
  RefreshCw,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

import {
  fetchOrders,
  fetchOrderSummary,
  updateOrderPaymentStatus,
  updateOrderStatus,
} from "../api/order.api.js";

/*
|--------------------------------------------------------------------------
| Status Constants
|--------------------------------------------------------------------------
*/

const PAYMENT_STATUSES = [
  "pending",
  "processing",
  "paid",
  "failed",
  "refunded",
  "cancelled",
];

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

/*
|--------------------------------------------------------------------------
| Admin API Helper
|--------------------------------------------------------------------------
|
| VITE_API_URL:
| http://localhost:5000/api/v1
|--------------------------------------------------------------------------
*/

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "";

const buildApiUrl = (path) => {
  const cleanBase =
    API_BASE_URL.replace(/\/$/, "");

  const cleanPath =
    path.startsWith("/")
      ? path
      : `/${path}`;

  return `${cleanBase}${cleanPath}`;
};

const adminApiRequest = async (
  path,
  {
    method = "GET",
    body,
  } = {}
) => {
  const token =
    localStorage.getItem("token");

  const response = await fetch(
    buildApiUrl(path),
    {
      method,

      credentials: "include",

      headers: {
        "Content-Type":
          "application/json",

        ...(token
          ? {
              Authorization:
                `Bearer ${token}`,
            }
          : {}),
      },

      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    }
  );

  const responseData =
    await response
      .json()
      .catch(() => ({}));

  if (!response.ok) {
    const requestError =
      new Error(
        responseData?.message ||
          "Request failed."
      );

    requestError.response = {
      status: response.status,
      data: responseData,
    };

    throw requestError;
  }

  return responseData;
};

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const getErrorMessage = (
  error,
  fallback = "Something went wrong."
) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
};

const formatMoney = (
  amount,
  currency = "AED"
) => {
  return new Intl.NumberFormat(
    "en-AE",
    {
      style: "currency",
      currency:
        String(
          currency || "AED"
        ).toUpperCase(),

      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(
    Number(amount || 0)
  );
};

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
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  ).format(parsedDate);
};

const formatStatus = (status) => {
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

const normalizeOrderStatus = (
  status
) => {
  if (
    status === "pending_payment"
  ) {
    return "pending";
  }

  if (status === "completed") {
    return "delivered";
  }

  return status || "pending";
};

const normalizePaymentStatus = (
  status
) => {
  if (
    status === "under_review"
  ) {
    return "processing";
  }

  return status || "pending";
};

const getStatusClass = (status) => {
  const normalizedStatus =
    String(status || "")
      .toLowerCase();

  const statusClasses = {
    pending:
      "border-amber-200 bg-amber-50 text-amber-700",

    pending_payment:
      "border-amber-200 bg-amber-50 text-amber-700",

    processing:
      "border-blue-200 bg-blue-50 text-blue-700",

    under_review:
      "border-blue-200 bg-blue-50 text-blue-700",

    confirmed:
      "border-cyan-200 bg-cyan-50 text-cyan-700",

    shipped:
      "border-violet-200 bg-violet-50 text-violet-700",

    paid:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    completed:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    delivered:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    failed:
      "border-red-200 bg-red-50 text-red-700",

    cancelled:
      "border-slate-300 bg-slate-100 text-slate-700",

    refunded:
      "border-purple-200 bg-purple-50 text-purple-700",
  };

  return (
    statusClasses[
      normalizedStatus
    ] ||
    "border-slate-200 bg-slate-100 text-slate-600"
  );
};

const getPaymentMethodIcon = (
  paymentMethod
) => {
  if (
    paymentMethod ===
    "bank_transfer"
  ) {
    return Banknote;
  }

  return CreditCard;
};

const getPaintingTitle = (
  order
) => {
  const firstItem =
    order?.items?.[0];

  return (
    firstItem?.title ||
    firstItem?.painting?.title ||
    "Painting"
  );
};

const getPaintingImage = (
  order
) => {
  const firstItem =
    order?.items?.[0];

  return (
    firstItem?.image?.url ||
    firstItem?.painting?.image?.url ||
    ""
  );
};

const getOrderItemCount = (
  order
) => {
  return (
    order?.items?.reduce(
      (total, item) =>
        total +
        Number(
          item?.quantity || 1
        ),
      0
    ) || 0
  );
};

/*
|--------------------------------------------------------------------------
| Orders Page
|--------------------------------------------------------------------------
*/

export default function Orders() {
  const navigate =
    useNavigate();

  const queryClient =
    useQueryClient();

  const [page, setPage] =
    useState(1);

  const [
    searchInput,
    setSearchInput,
  ] = useState("");

  const [search, setSearch] =
    useState("");

  const [
    paymentStatus,
    setPaymentStatus,
  ] = useState("");

  const [
    orderStatus,
    setOrderStatus,
  ] = useState("");

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState("");

  const [
    actionError,
    setActionError,
  ] = useState("");

  const limit = 10;

  /*
  |--------------------------------------------------------------------------
  | Summary Query
  |--------------------------------------------------------------------------
  */

  const {
    data: summaryResponse,
    isLoading:
      isSummaryLoading,
    isFetching:
      isSummaryFetching,
    isError:
      isSummaryError,
    error:
      summaryError,
    refetch:
      refetchSummary,
  } = useQuery({
    queryKey: [
      "admin-order-summary",
    ],

    queryFn:
      fetchOrderSummary,
  });

  /*
  |--------------------------------------------------------------------------
  | Orders Query
  |--------------------------------------------------------------------------
  */

  const {
    data: ordersResponse,
    isLoading:
      isOrdersLoading,
    isFetching,
    isError,
    error,
    refetch:
      refetchOrders,
  } = useQuery({
    queryKey: [
      "admin-orders",
      page,
      limit,
      search,
      paymentStatus,
      orderStatus,
      paymentMethod,
    ],

    queryFn: () =>
      fetchOrders({
        page,
        limit,
        search,
        paymentStatus,
        orderStatus,
        paymentMethod,
      }),
  });

  const summary =
    summaryResponse?.data
      ?.summary ||
    summaryResponse?.summary ||
    {};

  const orders =
    Array.isArray(
      ordersResponse?.data
        ?.orders
    )
      ? ordersResponse.data.orders
      : Array.isArray(
            ordersResponse?.orders
          )
        ? ordersResponse.orders
        : [];

  const pagination =
    ordersResponse?.data
      ?.pagination ||
    ordersResponse?.pagination ||
    {};

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(paymentStatus) ||
    Boolean(orderStatus) ||
    Boolean(paymentMethod);

  const currentPage =
    Number(
      pagination.currentPage
    ) ||
    Number(
      pagination.page
    ) ||
    page;

  const totalPages =
    Math.max(
      Number(
        pagination.totalPages
      ) || 1,
      1
    );

  const totalOrders =
    Number(
      pagination.totalOrders
    ) ||
    Number(
      pagination.total
    ) ||
    orders.length;

  const hasPreviousPage =
    pagination.hasPreviousPage ??
    currentPage > 1;

  const hasNextPage =
    pagination.hasNextPage ??
    currentPage < totalPages;

  /*
  |--------------------------------------------------------------------------
  | Refresh Queries
  |--------------------------------------------------------------------------
  */

  const refreshOrderData =
    async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey:
            ["admin-orders"],
        }),

        queryClient.invalidateQueries({
          queryKey:
            ["admin-order-summary"],
        }),

        queryClient.invalidateQueries({
          queryKey:
            ["admin-dashboard"],
        }),
      ]);

      await Promise.all([
        refetchOrders(),
        refetchSummary(),
      ]);
    };

  /*
  |--------------------------------------------------------------------------
  | Update Payment Status
  |--------------------------------------------------------------------------
  */

  const updatePaymentMutation =
    useMutation({
      mutationFn: async ({
        orderId,
        paymentStatus:
          nextPaymentStatus,
      }) => {
        return adminApiRequest(
          `/order/${orderId}/payment-status`,
          {
            method: "PATCH",

            body: {
              paymentStatus:
                nextPaymentStatus,
            },
          }
        );
      },

      onMutate: () => {
        setActionError("");
      },

      onSuccess: async () => {
        await refreshOrderData();
      },

      onError: (
        requestError
      ) => {
        setActionError(
          getErrorMessage(
            requestError,
            "Payment status could not be updated."
          )
        );
      },
    });

  /*
  |--------------------------------------------------------------------------
  | Update Order Status
  |--------------------------------------------------------------------------
  */

  const updateOrderMutation =
    useMutation({
      mutationFn: async ({
        orderId,
        orderStatus:
          nextOrderStatus,
      }) => {
        return adminApiRequest(
          `/order/${orderId}/status`,
          {
            method: "PATCH",

            body: {
              orderStatus:
                nextOrderStatus,
            },
          }
        );
      },

      onMutate: () => {
        setActionError("");
      },

      onSuccess: async () => {
        await refreshOrderData();
      },

      onError: (
        requestError
      ) => {
        setActionError(
          getErrorMessage(
            requestError,
            "Order status could not be updated."
          )
        );
      },
    });

  /*
  |--------------------------------------------------------------------------
  | Action Handlers
  |--------------------------------------------------------------------------
  */

  const handleSearch = (
    event
  ) => {
    event.preventDefault();

    setPage(1);

    setSearch(
      searchInput.trim()
    );
  };

  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setPaymentStatus("");
    setOrderStatus("");
    setPaymentMethod("");
    setPage(1);
    setActionError("");
  };

  const handleRefresh =
    async () => {
      setActionError("");

      await Promise.all([
        refetchSummary(),
        refetchOrders(),
      ]);
    };

  const handlePaymentStatusChange = (
    order,
    nextPaymentStatus
  ) => {
    if (
      !order?._id ||
      updatePaymentMutation
        .isPending ||
      updateOrderMutation
        .isPending
    ) {
      return;
    }

    updatePaymentMutation.mutate({
      orderId: order._id,

      paymentStatus:
        nextPaymentStatus,
    });
  };

  const handleOrderStatusChange = (
    order,
    nextOrderStatus
  ) => {
    if (
      !order?._id ||
      updateOrderMutation
        .isPending ||
      updatePaymentMutation
        .isPending
    ) {
      return;
    }

    updateOrderMutation.mutate({
      orderId: order._id,

      orderStatus:
        nextOrderStatus,
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Stats
  |--------------------------------------------------------------------------
  */

  const stats = [
    {
      title:
        "Painting Orders",

      value:
        summary.totalOrders || 0,

      subtitle:
        "All painting purchases",

      icon:
        ShoppingBag,

      iconBackground:
        "bg-blue-50",

      iconColor:
        "text-blue-600",
    },

    {
      title:
        "Paid Orders",

      value:
        summary.paidOrders || 0,

      subtitle:
        "Payment verified",

      icon:
        CircleDollarSign,

      iconBackground:
        "bg-emerald-50",

      iconColor:
        "text-emerald-600",
    },

    {
      title:
        "Pending Payments",

      value:
        summary.pendingPayments || 0,

      subtitle:
        "Awaiting verification",

      icon:
        Clock3,

      iconBackground:
        "bg-amber-50",

      iconColor:
        "text-amber-500",
    },

    {
      title:
        "Delivered Orders",

      value:
        summary.deliveredOrders ||
        0,

      subtitle:
        "Successfully delivered",

      icon:
        PackageCheck,

      iconBackground:
        "bg-violet-50",

      iconColor:
        "text-violet-600",
    },

    {
      title:
        "Paid Revenue",

      value:
        formatMoney(
          summary.totalRevenue,
          summary.currency ||
            "AED"
        ),

      subtitle:
        "Verified payments",

      icon:
        CircleDollarSign,

      iconBackground:
        "bg-purple-50",

      iconColor:
        "text-purple-600",
    },
  ];

  const isAnyUpdatePending =
    updatePaymentMutation
      .isPending ||
    updateOrderMutation
      .isPending;

  return (
    <div className="min-h-full bg-[#f7f8fc]">
      <main className="px-5 py-6 sm:px-6 lg:px-7">
        {/* Header */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight text-[#101828]">
              Painting Orders
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View, verify and manage
              customer painting orders.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={
              isFetching ||
              isSummaryFetching ||
              isAnyUpdatePending
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                isFetching ||
                isSummaryFetching
                  ? "animate-spin"
                  : ""
              }`}
            />

            Refresh
          </button>
        </div>

        {/* Error Message */}

        {(actionError ||
          isSummaryError) && (
          <div className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />

              <span>
                {actionError ||
                  getErrorMessage(
                    summaryError,
                    "Unable to load order summary."
                  )}
              </span>
            </div>

            {actionError && (
              <button
                type="button"
                onClick={() =>
                  setActionError("")
                }
                className="font-bold"
              >
                ×
              </button>
            )}
          </div>
        )}

        {/* Stats */}

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {stats.map((stat) => {
            const Icon =
              stat.icon;

            return (
              <div
                key={stat.title}
                className="min-h-[132px] rounded-xl border border-[#e7eaf0] bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <p className="mt-2 truncate text-[24px] font-bold tracking-tight text-[#101828]">
                      {isSummaryLoading
                        ? "..."
                        : stat.value}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {stat.subtitle}
                    </p>
                  </div>

                  <div
                    className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${stat.iconBackground}`}
                  >
                    <Icon
                      className={`h-5 w-5 ${stat.iconColor}`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters */}

        <section className="mb-5 overflow-hidden rounded-xl border border-[#e7eaf0] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                <Filter className="h-4 w-4 text-blue-600" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#101828]">
                  Filter Painting
                  Orders
                </h2>

                <p className="mt-0.5 text-xs text-slate-400">
                  Search by order number,
                  customer, email or phone.
                </p>
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-500 transition hover:text-red-600"
              >
                <X className="h-3.5 w-3.5" />

                Clear Filters
              </button>
            )}
          </div>

          <form
            onSubmit={handleSearch}
            className="p-4 sm:p-5"
          >
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              {/* Search */}

              <div className="relative md:col-span-2 xl:col-span-2">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="search"
                  value={
                    searchInput
                  }
                  onChange={(event) =>
                    setSearchInput(
                      event.target
                        .value
                    )
                  }
                  placeholder="Search order, customer, email or phone..."
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              {/* Payment Status */}

              <select
                value={
                  paymentStatus
                }
                onChange={(event) => {
                  setPaymentStatus(
                    event.target.value
                  );

                  setPage(1);
                }}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">
                  All Payments
                </option>

                {PAYMENT_STATUSES.map(
                  (status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {formatStatus(
                        status
                      )}
                    </option>
                  )
                )}
              </select>

              {/* Order Status */}

              <select
                value={
                  orderStatus
                }
                onChange={(event) => {
                  setOrderStatus(
                    event.target.value
                  );

                  setPage(1);
                }}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">
                  All Order Statuses
                </option>

                {ORDER_STATUSES.map(
                  (status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {formatStatus(
                        status
                      )}
                    </option>
                  )
                )}
              </select>

              {/* Payment Method */}

              <select
                value={
                  paymentMethod
                }
                onChange={(event) => {
                  setPaymentMethod(
                    event.target.value
                  );

                  setPage(1);
                }}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">
                  All Methods
                </option>

                <option value="bank_transfer">
                  Bank Transfer
                </option>

                <option value="ziina">
                  Ziina
                </option>
              </select>
            </div>

            <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleReset}
                disabled={
                  !hasActiveFilters
                }
                className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Reset
              </button>

              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Search className="h-4 w-4" />

                Search Orders
              </button>
            </div>
          </form>
        </section>

        {/* Orders Table */}

        <section className="overflow-hidden rounded-xl border border-[#e7eaf0] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-[#101828]">
                Painting Order List
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {totalOrders} total
                painting orders found
              </p>
            </div>

            {isFetching &&
              !isOrdersLoading && (
                <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-600">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />

                  Updating orders...
                </div>
              )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1400px]">
              <thead className="bg-slate-50/80">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">
                    Order
                  </th>

                  <th className="px-5 py-3.5">
                    Customer
                  </th>

                  <th className="px-5 py-3.5">
                    Painting
                  </th>

                  <th className="px-5 py-3.5">
                    Total
                  </th>

                  <th className="px-5 py-3.5">
                    Method
                  </th>

                  <th className="px-5 py-3.5">
                    Payment Status
                  </th>

                  <th className="px-5 py-3.5">
                    Order Status
                  </th>

                  <th className="px-5 py-3.5">
                    Date
                  </th>

                  <th className="px-5 py-3.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {isOrdersLoading ? (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-5 py-20 text-center"
                    >
                      <RefreshCw className="mx-auto h-7 w-7 animate-spin text-blue-500" />

                      <p className="mt-3 text-sm font-medium text-slate-600">
                        Loading painting
                        orders...
                      </p>
                    </td>
                  </tr>
                ) : isError ? (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-5 py-20 text-center"
                    >
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
                        <AlertCircle className="h-6 w-6 text-red-500" />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-red-600">
                        Unable to load
                        painting orders
                      </p>

                      <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                        {getErrorMessage(
                          error,
                          "Something went wrong while loading painting orders."
                        )}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          refetchOrders()
                        }
                        className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />

                        Try Again
                      </button>
                    </td>
                  </tr>
                ) : !orders.length ? (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-5 py-20 text-center"
                    >
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                        <ShoppingBag className="h-7 w-7 text-blue-400" />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-slate-700">
                        No painting orders
                        found
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Painting orders
                        will appear here
                        after checkout.
                      </p>

                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={
                            handleReset
                          }
                          className="mt-4 text-xs font-semibold text-blue-600 hover:text-blue-700"
                        >
                          Clear all filters
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  orders.map(
                    (order) => {
                      const itemCount =
                        getOrderItemCount(
                          order
                        );

                      const paintingTitle =
                        getPaintingTitle(
                          order
                        );

                      const paintingImage =
                        getPaintingImage(
                          order
                        );

                      const PaymentMethodIcon =
                        getPaymentMethodIcon(
                          order.paymentMethod
                        );

                      const currentPaymentStatus =
                        normalizePaymentStatus(
                          order.paymentStatus
                        );

                      const currentOrderStatus =
                        normalizeOrderStatus(
                          order.orderStatus
                        );

                      const isPaymentUpdating =
                        updatePaymentMutation
                          .isPending &&
                        updatePaymentMutation
                          .variables
                          ?.orderId ===
                          order._id;

                      const isOrderUpdating =
                        updateOrderMutation
                          .isPending &&
                        updateOrderMutation
                          .variables
                          ?.orderId ===
                          order._id;

                      const isRowUpdating =
                        isPaymentUpdating ||
                        isOrderUpdating;

                      return (
                        <tr
                          key={
                            order._id
                          }
                          className="transition hover:bg-slate-50/70"
                        >
                          {/* Order */}

                          <td className="px-5 py-4">
                            <p className="text-sm font-semibold text-[#101828]">
                              {order.orderNumber ||
                                "—"}
                            </p>

                            <p className="mt-1 max-w-[150px] truncate text-xs text-slate-400">
                              ID:{" "}
                              {order._id ||
                                "—"}
                            </p>
                          </td>

                          {/* Customer */}

                          <td className="px-5 py-4">
                            <p className="max-w-[180px] truncate text-sm font-semibold text-slate-700">
                              {order.customer
                                ?.fullName ||
                                "Unknown Customer"}
                            </p>

                            <p className="mt-1 max-w-[200px] truncate text-xs text-slate-400">
                              {order.customer
                                ?.email ||
                                "—"}
                            </p>

                            <p className="mt-1 max-w-[200px] truncate text-xs text-slate-400">
                              {order.customer
                                ?.phone ||
                                "—"}
                            </p>
                          </td>

                          {/* Painting */}

                          <td className="px-5 py-4">
                            <div className="flex min-w-[210px] items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-slate-400">
                                {paintingImage ? (
                                  <img
                                    src={
                                      paintingImage
                                    }
                                    alt={
                                      paintingTitle
                                    }
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <ImageIcon className="h-5 w-5" />
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="max-w-[170px] truncate text-sm font-semibold text-slate-700">
                                  {
                                    paintingTitle
                                  }
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  {itemCount}{" "}
                                  {itemCount ===
                                  1
                                    ? "item"
                                    : "items"}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Total */}

                          <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-[#101828]">
                            {formatMoney(
                              order.totalAmount,
                              order.currency ||
                                summary.currency ||
                                "AED"
                            )}
                          </td>

                          {/* Payment Method */}

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                                <PaymentMethodIcon className="h-4 w-4 text-slate-500" />
                              </div>

                              <span className="text-sm capitalize text-slate-600">
                                {order.paymentMethod
                                  ?.replaceAll(
                                    "_",
                                    " "
                                  ) ||
                                  "—"}
                              </span>
                            </div>
                          </td>

                          {/* Payment Status */}

                          <td className="px-5 py-4">
                            <div className="relative w-[150px]">
                              {isPaymentUpdating && (
                                <LoaderCircle className="absolute right-8 top-1/2 z-10 h-4 w-4 -translate-y-1/2 animate-spin text-slate-500" />
                              )}

                              <select
                                value={
                                  currentPaymentStatus
                                }
                                onChange={(
                                  event
                                ) =>
                                  handlePaymentStatusChange(
                                    order,
                                    event
                                      .target
                                      .value
                                  )
                                }
                                disabled={
                                  isRowUpdating
                                }
                                className={`h-9 w-full appearance-none rounded-lg border px-3 pr-8 text-xs font-semibold outline-none transition disabled:cursor-wait disabled:opacity-60 ${getStatusClass(
                                  currentPaymentStatus
                                )}`}
                              >
                                {PAYMENT_STATUSES.map(
                                  (
                                    status
                                  ) => (
                                    <option
                                      key={
                                        status
                                      }
                                      value={
                                        status
                                      }
                                      className="bg-white text-slate-700"
                                    >
                                      {formatStatus(
                                        status
                                      )}
                                    </option>
                                  )
                                )}
                              </select>

                              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2" />
                            </div>
                          </td>

                          {/* Order Status */}

                          <td className="px-5 py-4">
                            <div className="relative w-[150px]">
                              {isOrderUpdating && (
                                <LoaderCircle className="absolute right-8 top-1/2 z-10 h-4 w-4 -translate-y-1/2 animate-spin text-slate-500" />
                              )}

                              <select
                                value={
                                  currentOrderStatus
                                }
                                onChange={(
                                  event
                                ) =>
                                  handleOrderStatusChange(
                                    order,
                                    event
                                      .target
                                      .value
                                  )
                                }
                                disabled={
                                  isRowUpdating
                                }
                                className={`h-9 w-full appearance-none rounded-lg border px-3 pr-8 text-xs font-semibold outline-none transition disabled:cursor-wait disabled:opacity-60 ${getStatusClass(
                                  currentOrderStatus
                                )}`}
                              >
                                {ORDER_STATUSES.map(
                                  (
                                    status
                                  ) => (
                                    <option
                                      key={
                                        status
                                      }
                                      value={
                                        status
                                      }
                                      disabled={
                                        [
                                          "shipped",
                                          "delivered",
                                        ].includes(
                                          status
                                        ) &&
                                        currentPaymentStatus !==
                                          "paid"
                                      }
                                      className="bg-white text-slate-700"
                                    >
                                      {formatStatus(
                                        status
                                      )}
                                    </option>
                                  )
                                )}
                              </select>

                              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2" />
                            </div>
                          </td>

                          {/* Date */}

                          <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                            {formatDate(
                              order.createdAt
                            )}
                          </td>

                          {/* Action */}

                          <td className="px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/orders/${order._id}`
                                )
                              }
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                              title="View order details"
                              aria-label="View order details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    }
                  )
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}

          <div className="flex flex-col gap-4 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Page{" "}
              <span className="font-semibold text-slate-700">
                {currentPage}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {totalPages}
              </span>

              <span className="mx-2 text-slate-300">
                |
              </span>

              <span className="font-semibold text-slate-700">
                {totalOrders}
              </span>{" "}
              total painting orders
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setPage(
                    (current) =>
                      Math.max(
                        1,
                        current - 1
                      )
                  )
                }
                disabled={
                  !hasPreviousPage ||
                  isFetching
                }
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />

                Previous
              </button>

              <div className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white">
                {currentPage}
              </div>

              <button
                type="button"
                onClick={() =>
                  setPage(
                    (current) =>
                      current + 1
                  )
                }
                disabled={
                  !hasNextPage ||
                  isFetching
                }
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next

                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}