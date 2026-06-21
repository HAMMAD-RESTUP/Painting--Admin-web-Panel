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
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  BadgeCheck,
  CircleX,
  CreditCard,
  User,
  Mail,
  Phone,
  Building2,
  Hash,
  CalendarDays,
  Image as ImageIcon,
  Package,
  Loader2,
} from "lucide-react";

import {
  approvePayment,
  fetchPaymentById,
  rejectPayment,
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
  if (!status) {
    return "Unknown";
  }

  return status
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
    pending:
      "border-amber-200 bg-amber-50 text-amber-700",

    under_review:
      "border-blue-200 bg-blue-50 text-blue-700",

    paid:
      "border-emerald-200 bg-emerald-50 text-emerald-700",

    rejected:
      "border-red-200 bg-red-50 text-red-700",

    failed:
      "border-red-200 bg-red-50 text-red-700",

    cancelled:
      "border-gray-200 bg-gray-100 text-gray-700",

    refunded:
      "border-purple-200 bg-purple-50 text-purple-700",
  };

  return (
    classes[status] ||
    "border-gray-200 bg-gray-100 text-gray-700"
  );
};

/*
|--------------------------------------------------------------------------
| Payment Details
|--------------------------------------------------------------------------
*/
export default function PaymentDetails() {
  const { paymentId } =
    useParams();

  const navigate =
    useNavigate();

  const queryClient =
    useQueryClient();

  const [
    adminNote,
    setAdminNote,
  ] = useState("");

  const [
    rejectionReason,
    setRejectionReason,
  ] = useState("");

  const [
    actionMessage,
    setActionMessage,
  ] = useState("");

  const [
    actionError,
    setActionError,
  ] = useState("");

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: [
      "admin-payment",
      paymentId,
    ],

    queryFn: () =>
      fetchPaymentById(
        paymentId
      ),

    enabled:
      Boolean(paymentId),
  });

  const payment =
    data?.data?.payment;

  /*
  |--------------------------------------------------------------------------
  | Refresh Queries
  |--------------------------------------------------------------------------
  */
  const refreshPaymentQueries =
    async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [
            "admin-payment",
            paymentId,
          ],
        }),

        queryClient.invalidateQueries({
          queryKey: [
            "admin-payments",
          ],
        }),

        queryClient.invalidateQueries({
          queryKey: [
            "admin-payment-summary",
          ],
        }),

        queryClient.invalidateQueries({
          queryKey: [
            "admin-orders",
          ],
        }),

        queryClient.invalidateQueries({
          queryKey: [
            "admin-order-summary",
          ],
        }),
      ]);
    };

  /*
  |--------------------------------------------------------------------------
  | Approve Mutation
  |--------------------------------------------------------------------------
  */
  const approveMutation =
    useMutation({
      mutationFn: () =>
        approvePayment({
          paymentId,
          adminNote:
            adminNote.trim(),
        }),

      onSuccess:
        async (response) => {
          setActionError("");

          setActionMessage(
            response.message ||
              "Payment approved successfully."
          );

          await refreshPaymentQueries();
        },

      onError: (
        mutationError
      ) => {
        setActionMessage("");

        setActionError(
          mutationError
            ?.response
            ?.data
            ?.message ||
            mutationError
              ?.message ||
            "Unable to approve payment."
        );
      },
    });

  /*
  |--------------------------------------------------------------------------
  | Reject Mutation
  |--------------------------------------------------------------------------
  */
  const rejectMutation =
    useMutation({
      mutationFn: () =>
        rejectPayment({
          paymentId,

          rejectionReason:
            rejectionReason.trim(),

          adminNote:
            adminNote.trim(),
        }),

      onSuccess:
        async (response) => {
          setActionError("");

          setActionMessage(
            response.message ||
              "Payment rejected successfully."
          );

          setRejectionReason("");

          await refreshPaymentQueries();
        },

      onError: (
        mutationError
      ) => {
        setActionMessage("");

        setActionError(
          mutationError
            ?.response
            ?.data
            ?.message ||
            mutationError
              ?.message ||
            "Unable to reject payment."
        );
      },
    });

  const handleApprove = () => {
    setActionError("");
    setActionMessage("");

    approveMutation.mutate();
  };

  const handleReject = () => {
    setActionError("");
    setActionMessage("");

    if (
      !rejectionReason.trim()
    ) {
      setActionError(
        "Please enter a rejection reason."
      );

      return;
    }

    rejectMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#5b4bff]" />
      </div>
    );
  }

  if (
    isError ||
    !payment
  ) {
    return (
      <div className="p-8">
        <button
          type="button"
          onClick={() =>
            navigate("/payments")
          }
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#5b4bff]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to payments
        </button>

        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-700">
          {error
            ?.response
            ?.data
            ?.message ||
            "Payment not found."}
        </div>
      </div>
    );
  }

  const order =
    payment.order || {};

  const customer =
    order.customer || {};

  const canReview =
    payment.paymentMethod ===
      "bank_transfer" &&
    payment.status ===
      "under_review";

  const isSubmitting =
    approveMutation.isPending ||
    rejectMutation.isPending;

  return (
    <div className="min-h-full bg-[#f8f8fb] p-4 sm:p-6 lg:p-8">
      <button
        type="button"
        onClick={() =>
          navigate("/payments")
        }
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-[#5b4bff]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to payments
      </button>

      {/* Header */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#5b4bff]">
            Payment Review
          </p>

          <h1 className="mt-1 text-2xl font-semibold text-gray-900 sm:text-3xl">
            {order.orderNumber ||
              "Payment Details"}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Submitted{" "}
            {formatDate(
              payment.createdAt
            )}
          </p>
        </div>

        <span
          className={`inline-flex w-fit rounded-full border px-3 py-1.5 text-sm font-semibold ${getStatusClass(
            payment.status
          )}`}
        >
          {formatStatus(
            payment.status
          )}
        </span>
      </div>

      {actionMessage && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {actionMessage}
        </div>
      )}

      {actionError && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {actionError}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          {/* Proof */}
          <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                <ImageIcon className="h-5 w-5 text-[#5b4bff]" />
                Payment Proof
              </h2>
            </div>

            <div className="p-5">
              {payment.paymentProof
                ?.url ? (
                <a
                  href={
                    payment
                      .paymentProof
                      .url
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="block overflow-hidden rounded-2xl border border-gray-200 bg-gray-50"
                >
                  <img
                    src={
                      payment
                        .paymentProof
                        .url
                    }
                    alt="Bank transfer receipt"
                    className="max-h-[650px] w-full object-contain"
                  />
                </a>
              ) : (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50">
                  <ImageIcon className="h-10 w-10 text-gray-300" />

                  <p className="mt-3 text-sm font-medium text-gray-600">
                    No payment proof
                    uploaded
                  </p>
                </div>
              )}

              <div className="mt-4 grid gap-3 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    File name
                  </p>

                  <p className="mt-1 break-all text-sm font-medium text-gray-700">
                    {payment
                      .paymentProof
                      ?.originalName ||
                      "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Uploaded
                  </p>

                  <p className="mt-1 text-sm font-medium text-gray-700">
                    {formatDate(
                      payment
                        .paymentProof
                        ?.uploadedAt
                    )}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Order Items */}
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
                    className="flex items-center gap-4 p-5"
                  >
                    <div className="h-16 w-16 overflow-hidden rounded-xl bg-gray-100">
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
                          <Package className="h-5 w-5 text-gray-300" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-gray-900">
                        {
                          item.title
                        }
                      </p>

                      <p className="mt-1 text-sm capitalize text-gray-500">
                        {item.itemType}
                        {" · "}
                        Qty{" "}
                        {item.quantity}
                      </p>
                    </div>

                    <p className="font-semibold text-gray-900">
                      {formatMoney(
                        item.lineTotal,
                        order.currency ||
                          payment.currency
                      )}
                    </p>
                  </div>
                )
              )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          {/* Payment Details */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
              <CreditCard className="h-5 w-5 text-[#5b4bff]" />
              Payment Details
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Amount
                </span>

                <span className="font-semibold text-gray-900">
                  {formatMoney(
                    payment.amount,
                    payment.currency
                  )}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Method
                </span>

                <span className="font-medium capitalize text-gray-800">
                  {payment.paymentMethod
                    ?.replaceAll(
                      "_",
                      " "
                    )}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Transaction
                </span>

                <span className="break-all text-right font-medium text-gray-800">
                  {payment
                    .bankTransfer
                    ?.transactionReference ||
                    "—"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Sender
                </span>

                <span className="text-right font-medium text-gray-800">
                  {payment
                    .bankTransfer
                    ?.senderName ||
                    "—"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Bank
                </span>

                <span className="text-right font-medium text-gray-800">
                  {payment
                    .bankTransfer
                    ?.bankName ||
                    "—"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">
                  Transfer date
                </span>

                <span className="text-right font-medium text-gray-800">
                  {formatDate(
                    payment
                      .bankTransfer
                      ?.transferredAt
                  )}
                </span>
              </div>
            </div>
          </section>

          {/* Customer */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
              <User className="h-5 w-5 text-[#5b4bff]" />
              Customer
            </h2>

            <div className="space-y-3 text-sm text-gray-700">
              <p className="flex items-start gap-3">
                <User className="mt-0.5 h-4 w-4 text-gray-400" />

                {customer.fullName ||
                  payment.user
                    ?.fullName ||
                  "—"}
              </p>

              <p className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-gray-400" />

                {customer.email ||
                  payment.user
                    ?.email ||
                  "—"}
              </p>

              <p className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-gray-400" />

                {customer.phone ||
                  "—"}
              </p>
            </div>
          </section>

          {/* Bank Information */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
              <Building2 className="h-5 w-5 text-[#5b4bff]" />
              Bank Information
            </h2>

            <div className="space-y-3 text-sm">
              <p className="flex items-start gap-3 text-gray-700">
                <Hash className="mt-0.5 h-4 w-4 text-gray-400" />

                {payment
                  .bankTransfer
                  ?.transactionReference ||
                  "No reference"}
              </p>

              <p className="flex items-start gap-3 text-gray-700">
                <Building2 className="mt-0.5 h-4 w-4 text-gray-400" />

                {payment
                  .bankTransfer
                  ?.bankName ||
                  "No bank provided"}
              </p>

              <p className="flex items-start gap-3 text-gray-700">
                <CalendarDays className="mt-0.5 h-4 w-4 text-gray-400" />

                {formatDate(
                  payment
                    .bankTransfer
                    ?.transferredAt
                )}
              </p>
            </div>
          </section>

          {/* Review */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold text-gray-900">
              Payment Review
            </h2>

            {canReview ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Admin note
                  </label>

                  <textarea
                    value={
                      adminNote
                    }
                    onChange={(
                      event
                    ) =>
                      setAdminNote(
                        event.target
                          .value
                      )
                    }
                    rows="3"
                    placeholder="Optional internal note"
                    className="w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#5b4bff] focus:ring-4 focus:ring-[#5b4bff]/10"
                  />
                </div>

                <button
                  type="button"
                  onClick={
                    handleApprove
                  }
                  disabled={
                    isSubmitting
                  }
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {approveMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <BadgeCheck className="h-4 w-4" />
                  )}

                  Approve Payment
                </button>

                <div className="border-t border-gray-100 pt-4">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Rejection reason
                  </label>

                  <textarea
                    value={
                      rejectionReason
                    }
                    onChange={(
                      event
                    ) =>
                      setRejectionReason(
                        event.target
                          .value
                      )
                    }
                    rows="3"
                    placeholder="Explain why the receipt is rejected"
                    className="w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
                  />
                </div>

                <button
                  type="button"
                  onClick={
                    handleReject
                  }
                  disabled={
                    isSubmitting
                  }
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {rejectMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CircleX className="h-4 w-4" />
                  )}

                  Reject Payment
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <p className="rounded-xl bg-gray-50 p-3 text-gray-600">
                  This payment is no
                  longer waiting for
                  review.
                </p>

                {payment.rejectionReason && (
                  <div className="rounded-xl border border-red-100 bg-red-50 p-3">
                    <p className="font-medium text-red-700">
                      Rejection reason
                    </p>

                    <p className="mt-1 text-red-600">
                      {
                        payment.rejectionReason
                      }
                    </p>
                  </div>
                )}

                {payment.adminNote && (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                    <p className="font-medium text-gray-700">
                      Admin note
                    </p>

                    <p className="mt-1 text-gray-600">
                      {
                        payment.adminNote
                      }
                    </p>
                  </div>
                )}

                <p className="text-xs text-gray-500">
                  Reviewed:{" "}
                  {formatDate(
                    payment.reviewedAt
                  )}
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}