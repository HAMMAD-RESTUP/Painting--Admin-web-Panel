import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import { useNavigate } from "react-router-dom";

import {
  AlertCircle,
  BadgeCheck,
  Banknote,
  ChevronLeft,
  ChevronRight,
  CircleX,
  CreditCard,
  Eye,
  Filter,
  Image as ImageIcon,
  RefreshCw,
  Search,
  Clock3,
  X,
} from "lucide-react";

import {
  fetchPayments,
  fetchPaymentSummary,
} from "../api/payment.api.js";

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const formatMoney = (
  amount,
  currency = "AED"
) => {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
};

const formatDate = (date) => {
  if (!date) {
    return "—";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
};

const formatStatus = (status) => {
  if (!status) {
    return "Unknown";
  }

  return String(status)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
};

const getStatusClass = (status) => {
  const normalizedStatus = String(
    status || ""
  ).toLowerCase();

  const classes = {
    pending:
      "border-amber-200 bg-amber-50 text-amber-700",

    under_review:
      "border-blue-200 bg-blue-50 text-blue-700",

    paid:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    approved:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    rejected:
      "border-red-200 bg-red-50 text-red-700",

    failed:
      "border-red-200 bg-red-50 text-red-700",

    cancelled:
      "border-slate-200 bg-slate-100 text-slate-600",

    refunded:
      "border-violet-200 bg-violet-50 text-violet-700",
  };

  return (
    classes[normalizedStatus] ||
    "border-slate-200 bg-slate-100 text-slate-600"
  );
};

const getPaymentMethodIcon = (
  paymentMethod
) => {
  if (paymentMethod === "bank_transfer") {
    return Banknote;
  }

  return CreditCard;
};

/*
|--------------------------------------------------------------------------
| Payments Page
|--------------------------------------------------------------------------
*/

export default function Payments() {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);

  const [searchInput, setSearchInput] =
    useState("");

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState("");

  const limit = 10;

  /*
  |--------------------------------------------------------------------------
  | Summary Query
  |--------------------------------------------------------------------------
  */

  const {
    data: summaryResponse,
    isLoading: isSummaryLoading,
    isFetching: isSummaryFetching,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ["admin-payment-summary"],
    queryFn: fetchPaymentSummary,
  });

  /*
  |--------------------------------------------------------------------------
  | Payments Query
  |--------------------------------------------------------------------------
  */

  const {
    data: paymentsResponse,
    isLoading: isPaymentsLoading,
    isFetching,
    isError,
    error,
    refetch: refetchPayments,
  } = useQuery({
    queryKey: [
      "admin-payments",
      page,
      limit,
      status,
      paymentMethod,
      search,
    ],

    queryFn: () =>
      fetchPayments({
        page,
        limit,
        status,
        paymentMethod,
        search,
      }),
  });

  /*
  |--------------------------------------------------------------------------
  | Response Data
  |--------------------------------------------------------------------------
  */

  const summary =
    summaryResponse?.data?.summary ||
    summaryResponse?.summary ||
    {};

  const statusCounts =
    summary.statusCounts || {};

  const payments =
    paymentsResponse?.data?.payments ||
    paymentsResponse?.payments ||
    [];

  const pagination =
    paymentsResponse?.data?.pagination ||
    paymentsResponse?.pagination ||
    {};

  const currentPage =
    Number(pagination.currentPage) ||
    Number(pagination.page) ||
    page;

  const totalPages =
    Number(pagination.totalPages) || 1;

  const totalPayments =
    Number(pagination.totalPayments) ||
    Number(pagination.total) ||
    payments.length;

  const hasPreviousPage =
    pagination.hasPreviousPage ??
    currentPage > 1;

  const hasNextPage =
    pagination.hasNextPage ??
    currentPage < totalPages;

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(status) ||
    Boolean(paymentMethod);

  /*
  |--------------------------------------------------------------------------
  | Actions
  |--------------------------------------------------------------------------
  */

  const handleSearch = (event) => {
    event.preventDefault();

    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setPaymentMethod("");
    setPage(1);
  };

  const handleRefresh = () => {
    refetchSummary();
    refetchPayments();
  };

  /*
  |--------------------------------------------------------------------------
  | Summary Cards
  |--------------------------------------------------------------------------
  */

  const stats = [
    {
      title: "Total Payments",
      value: summary.totalPayments || 0,
      subtitle: "All payment records",
      icon: CreditCard,
      iconBackground: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Under Review",
      value:
        statusCounts.under_review || 0,
      subtitle: "Waiting for approval",
      icon: Clock3,
      iconBackground: "bg-amber-50",
      iconColor: "text-amber-500",
    },
    {
      title: "Paid Payments",
      value: statusCounts.paid || 0,
      subtitle: "Successfully approved",
      icon: BadgeCheck,
      iconBackground: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Paid Amount",
      value: formatMoney(
        summary.totalPaidAmount,
        summary.currency || "AED"
      ),
      subtitle: "Total received amount",
      icon: Banknote,
      iconBackground: "bg-violet-50",
      iconColor: "text-violet-600",
    },
  ];

  return (
    <div className="min-h-full bg-[#f7f8fc]">
      <main className="px-5 py-6 sm:px-6 lg:px-7">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight text-[#101828]">
              Payments
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Review payment proofs and manage customer
              payments.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={
              isFetching ||
              isSummaryFetching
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

        {/* Summary Cards */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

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
                  Filter Payments
                </h2>

                <p className="mt-0.5 text-xs text-slate-400">
                  Search by order, customer or transaction.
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
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(260px,1fr)_190px_190px_auto]">
              <div className="relative md:col-span-2 xl:col-span-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) =>
                    setSearchInput(
                      event.target.value
                    )
                  }
                  placeholder="Search order, customer or transaction..."
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">
                  All Statuses
                </option>

                <option value="pending">
                  Pending
                </option>

                <option value="under_review">
                  Under Review
                </option>

                <option value="paid">
                  Paid
                </option>

                <option value="rejected">
                  Rejected
                </option>

                <option value="failed">
                  Failed
                </option>

                <option value="cancelled">
                  Cancelled
                </option>

                <option value="refunded">
                  Refunded
                </option>
              </select>

              <select
                value={paymentMethod}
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

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <Search className="h-4 w-4" />

                  Search
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!hasActiveFilters}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Reset
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Payment Table */}
        <section className="overflow-hidden rounded-xl border border-[#e7eaf0] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-[#101828]">
                Payment List
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {totalPayments} total payments found
              </p>
            </div>

            {isFetching &&
              !isPaymentsLoading && (
                <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-600">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />

                  Updating payments...
                </div>
              )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead className="bg-slate-50/80">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">
                    Order
                  </th>

                  <th className="px-5 py-3.5">
                    Customer
                  </th>

                  <th className="px-5 py-3.5">
                    Method
                  </th>

                  <th className="px-5 py-3.5">
                    Amount
                  </th>

                  <th className="px-5 py-3.5">
                    Status
                  </th>

                  <th className="px-5 py-3.5">
                    Payment Proof
                  </th>

                  <th className="px-5 py-3.5">
                    Submitted
                  </th>

                  <th className="px-5 py-3.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {isPaymentsLoading ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-5 py-20 text-center"
                    >
                      <RefreshCw className="mx-auto h-7 w-7 animate-spin text-blue-500" />

                      <p className="mt-3 text-sm font-medium text-slate-600">
                        Loading payments...
                      </p>
                    </td>
                  </tr>
                ) : isError ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-5 py-20 text-center"
                    >
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
                        <AlertCircle className="h-6 w-6 text-red-500" />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-red-600">
                        Unable to load payments
                      </p>

                      <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                        {error?.response?.data
                          ?.message ||
                          error?.message ||
                          "Something went wrong while loading payments."}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          refetchPayments()
                        }
                        className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />

                        Try Again
                      </button>
                    </td>
                  </tr>
                ) : !payments.length ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-5 py-20 text-center"
                    >
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                        <CreditCard className="h-7 w-7 text-blue-400" />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-slate-700">
                        No payments found
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Submitted payments will appear here.
                      </p>

                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="mt-4 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
                        >
                          Clear all filters
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => {
                    const PaymentMethodIcon =
                      getPaymentMethodIcon(
                        payment.paymentMethod
                      );

                    const proofUrl =
                      payment.paymentProof?.url ||
                      payment.bankTransfer
                        ?.paymentProof?.url ||
                      "";

                    const reference =
                      payment.bankTransfer
                        ?.transactionReference ||
                      payment.provider
                        ?.transactionId ||
                      payment.transactionReference ||
                      "No reference";

                    const customerName =
                      payment.order?.customer
                        ?.fullName ||
                      payment.user?.fullName ||
                      "Unknown Customer";

                    const customerEmail =
                      payment.order?.customer
                        ?.email ||
                      payment.user?.email ||
                      "—";

                    return (
                      <tr
                        key={payment._id}
                        className="transition hover:bg-slate-50/70"
                      >
                        {/* Order */}
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-[#101828]">
                            {payment.order
                              ?.orderNumber || "—"}
                          </p>

                          <p className="mt-1 max-w-[170px] truncate text-xs text-slate-400">
                            {reference}
                          </p>
                        </td>

                        {/* Customer */}
                        <td className="px-5 py-4">
                          <p className="max-w-[180px] truncate text-sm font-semibold text-slate-700">
                            {customerName}
                          </p>

                          <p className="mt-1 max-w-[210px] truncate text-xs text-slate-400">
                            {customerEmail}
                          </p>
                        </td>

                        {/* Method */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50">
                              <PaymentMethodIcon className="h-4 w-4 text-blue-600" />
                            </div>

                            <span className="text-sm font-medium capitalize text-slate-600">
                              {payment.paymentMethod
                                ?.replaceAll(
                                  "_",
                                  " "
                                ) || "—"}
                            </span>
                          </div>
                        </td>

                        {/* Amount */}
                        <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-[#101828]">
                          {formatMoney(
                            payment.amount,
                            payment.currency ||
                              summary.currency ||
                              "AED"
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClass(
                              payment.status
                            )}`}
                          >
                            {formatStatus(
                              payment.status
                            )}
                          </span>
                        </td>

                        {/* Proof */}
                        <td className="px-5 py-4">
                          {proofUrl ? (
                            <button
                              type="button"
                              onClick={() =>
                                window.open(
                                  proofUrl,
                                  "_blank",
                                  "noopener,noreferrer"
                                )
                              }
                              className="group relative h-12 w-12 overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                              title="Open payment proof"
                            >
                              <img
                                src={proofUrl}
                                alt="Payment proof"
                                className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                              />

                              <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/20">
                                <Eye className="h-4 w-4 text-transparent transition group-hover:text-white" />
                              </span>
                            </button>
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50">
                              <ImageIcon className="h-5 w-5 text-slate-300" />
                            </div>
                          )}
                        </td>

                        {/* Submitted */}
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                          {formatDate(
                            payment.paymentProof
                              ?.uploadedAt ||
                              payment.bankTransfer
                                ?.submittedAt ||
                              payment.createdAt
                          )}
                        </td>

                        {/* Action */}
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/payments/${payment._id}`
                              )
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                            title="View payment details"
                            aria-label="View payment details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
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
                {totalPayments}
              </span>{" "}
              total payments
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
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