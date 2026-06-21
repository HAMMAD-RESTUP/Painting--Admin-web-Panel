import {
  useMemo,
  useState,
} from "react";

import {
  useQuery,
} from "@tanstack/react-query";

import {
  useNavigate,
} from "react-router-dom";

import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  CircleDollarSign,
  CreditCard,
  Image as ImageIcon,
  Landmark,
  RefreshCw,
  ShoppingBag,
  Users,
} from "lucide-react";

import {
  fetchDashboardData,
} from "../api/dashboard.api.js";

import {
  ROUTES,
} from "../config/routes.js";

/*
|--------------------------------------------------------------------------
| Constants
|--------------------------------------------------------------------------
*/

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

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
      maximumFractionDigits: 0,
    }
  ).format(
    Number(amount || 0)
  );
};

const formatCompactMoney = (
  amount,
  currency = "AED"
) => {
  const numericAmount =
    Number(amount || 0);

  if (numericAmount >= 1000000) {
    return `${currency} ${(
      numericAmount / 1000000
    ).toFixed(1)}M`;
  }

  if (numericAmount >= 1000) {
    return `${currency} ${(
      numericAmount / 1000
    ).toFixed(0)}K`;
  }

  return `${currency} ${Math.round(
    numericAmount
  )}`;
};

const formatDate = (
  date
) => {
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
    }
  ).format(parsedDate);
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

const getInitials = (
  name = ""
) => {
  const initials =
    String(name)
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(
        (part) =>
          part.charAt(0)
      )
      .join("")
      .toUpperCase();

  return initials || "U";
};

const getStatusClass = (
  status
) => {
  const normalizedStatus =
    String(status || "")
      .toLowerCase();

  const classes = {
    paid:
      "bg-emerald-50 text-emerald-700",

    active:
      "bg-emerald-50 text-emerald-700",

    delivered:
      "bg-emerald-50 text-emerald-700",

    completed:
      "bg-emerald-50 text-emerald-700",

    pending:
      "bg-amber-50 text-amber-700",

    pending_payment:
      "bg-amber-50 text-amber-700",

    under_review:
      "bg-amber-50 text-amber-700",

    confirmed:
      "bg-blue-50 text-blue-700",

    processing:
      "bg-blue-50 text-blue-700",

    shipped:
      "bg-violet-50 text-violet-700",

    cancelled:
      "bg-red-50 text-red-700",

    rejected:
      "bg-red-50 text-red-700",

    failed:
      "bg-red-50 text-red-700",
  };

  return (
    classes[normalizedStatus] ||
    "bg-slate-100 text-slate-600"
  );
};

/*
|--------------------------------------------------------------------------
| Chart Helpers
|--------------------------------------------------------------------------
*/

const createChartPoints = ({
  values,
  width,
  height,
  padding,
  maxValue,
}) => {
  if (!values.length) {
    return [];
  }

  const usableWidth =
    width - padding * 2;

  const usableHeight =
    height - padding * 2;

  return values.map(
    (
      value,
      index
    ) => {
      const x =
        values.length === 1
          ? width / 2
          : padding +
            (index /
              (values.length -
                1)) *
              usableWidth;

      const percentage =
        maxValue > 0
          ? Number(value || 0) /
            maxValue
          : 0;

      const y =
        height -
        padding -
        percentage *
          usableHeight;

      return {
        x,
        y,
      };
    }
  );
};

const createLinePath = (
  points
) => {
  if (!points.length) {
    return "";
  }

  return points
    .map(
      (
        point,
        index
      ) =>
        `${
          index === 0
            ? "M"
            : "L"
        } ${point.x} ${point.y}`
    )
    .join(" ");
};

const createAreaPath = ({
  points,
  height,
  padding,
}) => {
  if (!points.length) {
    return "";
  }

  const firstPoint =
    points[0];

  const lastPoint =
    points[
      points.length - 1
    ];

  return [
    `M ${firstPoint.x} ${
      height - padding
    }`,

    ...points.map(
      (point) =>
        `L ${point.x} ${point.y}`
    ),

    `L ${lastPoint.x} ${
      height - padding
    }`,

    "Z",
  ].join(" ");
};

/*
|--------------------------------------------------------------------------
| Dashboard
|--------------------------------------------------------------------------
*/

export default function Dashboard() {
  const navigate =
    useNavigate();

  const currentYear =
    new Date().getFullYear();

  const [year, setYear] =
    useState(currentYear);

  const {
    data: dashboardResponse,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "admin-dashboard",
      year,
    ],

    queryFn: () =>
      fetchDashboardData({
        year,
      }),
  });

  const dashboard =
    dashboardResponse?.data ||
    {};

  const summary =
    dashboard.summary || {};

  const recentOrders =
    dashboard.recentOrders ||
    [];

  const recentUsers =
    dashboard.recentUsers ||
    [];

  const monthlyRevenue =
    dashboard.revenueChart
      ?.monthlyRevenue || [];

  /*
  |--------------------------------------------------------------------------
  | Revenue Chart Data
  |--------------------------------------------------------------------------
  */

  const chartData =
    useMemo(() => {
      return MONTHS.map(
        (
          month,
          index
        ) => {
          const record =
            monthlyRevenue.find(
              (item) =>
                Number(
                  item.month
                ) ===
                index + 1
            ) || {};

          return {
            month,

            paintingRevenue:
              Number(
                record.paintingRevenue ??
                  0
              ),

            courseRevenue:
              Number(
                record.courseRevenue ??
                  0
              ),
          };
        }
      );
    }, [monthlyRevenue]);

  const hasRevenueData =
    chartData.some(
      (item) =>
        item.paintingRevenue > 0 ||
        item.courseRevenue > 0
    );

  const paintingRevenue =
    chartData.map(
      (item) =>
        item.paintingRevenue
    );

  const courseRevenue =
    chartData.map(
      (item) =>
        item.courseRevenue
    );

  const maxRevenue =
    Math.max(
      ...paintingRevenue,
      ...courseRevenue,
      1
    );

  const chartWidth = 960;
  const chartHeight = 250;
  const chartPadding = 45;

  const paintingPoints =
    createChartPoints({
      values:
        paintingRevenue,

      width:
        chartWidth,

      height:
        chartHeight,

      padding:
        chartPadding,

      maxValue:
        maxRevenue,
    });

  const coursePoints =
    createChartPoints({
      values:
        courseRevenue,

      width:
        chartWidth,

      height:
        chartHeight,

      padding:
        chartPadding,

      maxValue:
        maxRevenue,
    });

  const paintingPath =
    createLinePath(
      paintingPoints
    );

  const coursePath =
    createLinePath(
      coursePoints
    );

  const paintingArea =
    createAreaPath({
      points:
        paintingPoints,

      height:
        chartHeight,

      padding:
        chartPadding,
    });

  /*
  |--------------------------------------------------------------------------
  | Order Status Data
  |--------------------------------------------------------------------------
  */

  const backendStatusCounts =
    summary.orderStatusCounts ||
    dashboard.orderStatusCounts ||
    {};

  const recentStatusCounts =
    recentOrders.reduce(
      (
        result,
        order
      ) => {
        const status =
          order.orderStatus ||
          "pending";

        result[status] =
          (result[status] ||
            0) + 1;

        return result;
      },
      {}
    );

  const statusCounts =
    Object.keys(
      backendStatusCounts
    ).length
      ? backendStatusCounts
      : recentStatusCounts;

  const orderSegments = [
    {
      label: "Pending",

      value:
        Number(
          statusCounts.pending ||
            0
        ) +
        Number(
          statusCounts
            .pending_payment ||
            0
        ),

      color: "#f6c453",
    },
    {
      label: "Confirmed",

      value:
        Number(
          statusCounts.processing ||
            statusCounts.confirmed ||
            0
        ),

      color: "#4f9cf9",
    },
    {
      label: "Shipped",

      value:
        Number(
          statusCounts.shipped ||
            0
        ),

      color: "#8b5cf6",
    },
    {
      label: "Delivered",

      value:
        Number(
          statusCounts.delivered ||
            0
        ) +
        Number(
          statusCounts.completed ||
            0
        ),

      color: "#34d399",
    },
    {
      label: "Cancelled",

      value:
        Number(
          statusCounts.cancelled ||
            0
        ),

      color: "#fb7185",
    },
  ];

  const statusTotal =
    orderSegments.reduce(
      (
        total,
        segment
      ) =>
        total +
        segment.value,
      0
    );

  const donutBackground =
    useMemo(() => {
      if (!statusTotal) {
        return "conic-gradient(#eef2f7 0% 100%)";
      }

      let currentPosition =
        0;

      const gradientParts =
        orderSegments.map(
          (segment) => {
            const percentage =
              (segment.value /
                statusTotal) *
              100;

            const start =
              currentPosition;

            const end =
              currentPosition +
              percentage;

            currentPosition =
              end;

            return `${segment.color} ${start}% ${end}%`;
          }
        );

      return `conic-gradient(${gradientParts.join(
        ", "
      )})`;
    }, [
      orderSegments,
      statusTotal,
    ]);

  /*
  |--------------------------------------------------------------------------
  | Metric Cards
  |--------------------------------------------------------------------------
  */

  const metrics = [
    {
      title:
        "Total Users",

      value:
        summary.totalUsers ||
        0,

      icon:
        Users,

      iconBox:
        "bg-violet-50",

      iconColor:
        "text-violet-600",
    },
    {
      title:
        "Total Paintings",

      value:
        summary.totalPaintings ||
        0,

      icon:
        ImageIcon,

      iconBox:
        "bg-rose-50",

      iconColor:
        "text-rose-500",
    },
    {
      title:
        "Painting Orders",

      value:
        summary.paintingOrders ??
        summary.totalOrders ??
        0,

      icon:
        ShoppingBag,

      iconBox:
        "bg-amber-50",

      iconColor:
        "text-amber-500",
    },
    {
      title:
        "Course Sales",

      value:
        summary.courseSales ??
        summary.activeEnrollments ??
        0,

      icon:
        BookOpen,

      iconBox:
        "bg-emerald-50",

      iconColor:
        "text-emerald-600",
    },
    {
      title:
        "Total Revenue",

      value:
        formatMoney(
          summary.totalRevenue,
          summary.currency ||
            "AED"
        ),

      icon:
        CircleDollarSign,

      iconBox:
        "bg-purple-50",

      iconColor:
        "text-purple-600",
    },
  ];

  return (
    <div className="min-h-full bg-[#f7f8fc]">
      <main className="px-5 py-6 sm:px-6 lg:px-7">
        {/* Page Heading */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight text-[#101828]">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Welcome back, Admin!
              Here&apos;s what&apos;s
              happening today.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              refetch()
            }
            disabled={
              isFetching
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                isFetching
                  ? "animate-spin"
                  : ""
              }`}
            />

            Refresh
          </button>
        </div>

        {/* Error */}
        {isError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error
              ?.response
              ?.data
              ?.message ||
              error?.message ||
              "Unable to load dashboard data."}
          </div>
        )}

        {/* Metric Cards */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {metrics.map(
            (metric) => {
              const Icon =
                metric.icon;

              return (
                <div
                  key={
                    metric.title
                  }
                  className="min-h-[138px] rounded-xl border border-[#e7eaf0] bg-white p-4 shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-slate-500">
                        {
                          metric.title
                        }
                      </p>

                      <p className="mt-2 truncate text-[25px] font-bold tracking-tight text-[#101828]">
                        {isLoading
                          ? "..."
                          : metric.value}
                      </p>
                    </div>

                    <div
                      className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${metric.iconBox}`}
                    >
                      <Icon
                        className={`h-5 w-5 ${metric.iconColor}`}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-1 text-[11px]">
                    <span className="font-semibold text-emerald-600">
                      Live
                    </span>

                    <span className="text-slate-400">
                      current data
                    </span>
                  </div>
                </div>
              );
            }
          )}
        </div>

        {/* Charts */}
        <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_380px]">
          {/* Revenue Overview */}
          <section className="rounded-xl border border-[#e7eaf0] bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-base font-bold text-[#101828]">
                Revenue Overview
              </h2>

              <div className="relative">
                <select
                  value={year}
                  onChange={(
                    event
                  ) =>
                    setYear(
                      Number(
                        event.target
                          .value
                      )
                    )
                  }
                  className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-4 pr-9 text-sm font-medium text-slate-600 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                >
                  <option
                    value={
                      currentYear
                    }
                  >
                    {currentYear}
                  </option>

                  <option
                    value={
                      currentYear - 1
                    }
                  >
                    {currentYear - 1}
                  </option>

                  <option
                    value={
                      currentYear - 2
                    }
                  >
                    {currentYear - 2}
                  </option>
                </select>

                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            {hasRevenueData ? (
              <div className="overflow-x-auto overflow-y-hidden">
                <div className="min-w-[700px] pb-3">
                  <svg
                    viewBox={`0 0 ${chartWidth} ${
                      chartHeight + 28
                    }`}
                    className="h-[300px] w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id="dashboardRevenueGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#6d5dfc"
                          stopOpacity="0.18"
                        />

                        <stop
                          offset="100%"
                          stopColor="#6d5dfc"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                    {[0, 1, 2, 3, 4].map(
                      (
                        lineIndex
                      ) => {
                        const y =
                          chartPadding +
                          (lineIndex *
                            (chartHeight -
                              chartPadding *
                                2)) /
                            4;

                        const labelValue =
                          maxRevenue -
                          (lineIndex *
                            maxRevenue) /
                            4;

                        return (
                          <g
                            key={
                              lineIndex
                            }
                          >
                            <line
                              x1={
                                chartPadding
                              }
                              y1={y}
                              x2={
                                chartWidth -
                                chartPadding
                              }
                              y2={y}
                              stroke="#edf1f5"
                              strokeWidth="1"
                            />

                            <text
                              x="0"
                              y={
                                y + 4
                              }
                              fill="#94a3b8"
                              fontSize="10"
                            >
                              {formatCompactMoney(
                                labelValue,
                                summary.currency ||
                                  "AED"
                              )}
                            </text>
                          </g>
                        );
                      }
                    )}

                    <path
                      d={
                        paintingArea
                      }
                      fill="url(#dashboardRevenueGradient)"
                    />

                    <path
                      d={
                        paintingPath
                      }
                      fill="none"
                      stroke="#6d5dfc"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <path
                      d={
                        coursePath
                      }
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="8 7"
                    />

                    {paintingPoints.map(
                      (
                        point,
                        index
                      ) => (
                        <circle
                          key={`painting-${index}`}
                          cx={
                            point.x
                          }
                          cy={
                            point.y
                          }
                          r="3.5"
                          fill="#6d5dfc"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                      )
                    )}

                    {MONTHS.map(
                      (
                        month,
                        index
                      ) => {
                        const point =
                          paintingPoints[
                            index
                          ];

                        if (!point) {
                          return null;
                        }

                        return (
                          <text
                            key={
                              month
                            }
                            x={
                              point.x
                            }
                            y={
                              chartHeight +
                              18
                            }
                            textAnchor="middle"
                            fill="#94a3b8"
                            fontSize="11"
                          >
                            {
                              month
                            }
                          </text>
                        );
                      }
                    )}
                  </svg>

                  <div className="mt-2 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-500">
                    <div className="flex items-center gap-2">
                      <span className="h-0.5 w-7 bg-violet-600" />

                      Painting Revenue
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-7 border-t-2 border-dashed border-emerald-400" />

                      Course Revenue
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-[285px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
                  <CircleDollarSign className="h-7 w-7 text-slate-300" />
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-600">
                  No revenue data yet
                </p>

                <p className="mt-1 text-center text-xs text-slate-400">
                  Paid painting and
                  course orders will
                  appear here.
                </p>
              </div>
            )}
          </section>

          {/* Orders Overview */}
          <section className="rounded-xl border border-[#e7eaf0] bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <h2 className="text-base font-bold text-[#101828]">
              Orders Overview
            </h2>

            <div className="mt-7 flex flex-col items-center gap-7">
              {statusTotal > 0 ? (
                <div
                  className="relative flex h-44 w-44 flex-shrink-0 items-center justify-center rounded-full"
                  style={{
                    background:
                      donutBackground,
                  }}
                >
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white shadow-inner">
                    <p className="text-2xl font-bold text-[#101828]">
                      {summary.totalOrders ||
                        statusTotal}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Total Orders
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex h-44 w-44 flex-col items-center justify-center rounded-full border-[20px] border-slate-100 bg-white">
                  <p className="text-2xl font-bold text-[#101828]">
                    0
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Total Orders
                  </p>
                </div>
              )}

              <div className="w-full space-y-3.5">
                {orderSegments.map(
                  (segment) => (
                    <div
                      key={
                        segment.label
                      }
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              segment.color,
                          }}
                        />

                        <span className="text-sm font-medium text-slate-600">
                          {
                            segment.label
                          }
                        </span>
                      </div>

                      <span className="text-sm font-semibold text-[#101828]">
                        {
                          segment.value
                        }
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(
                  ROUTES.ORDERS
                )
              }
              className="mt-6 ml-auto flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600"
            >
              View All Orders

              <ArrowRight className="h-4 w-4" />
            </button>
          </section>
        </div>

        {/* Recent Tables */}
        <div className="flex-1">
          {/* Recent Orders */}
          <section className="overflow-hidden rounded-xl border border-[#e7eaf0] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-bold text-[#101828]">
                Recent Orders
              </h2>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    ROUTES.ORDERS
                  )
                }
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-violet-600 transition hover:bg-violet-50"
              >
                View All Orders
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead className="bg-slate-50/70">
                  <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3.5">
                      Order ID
                    </th>

                    <th className="px-5 py-3.5">
                      Customer
                    </th>

                    <th className="px-5 py-3.5">
                      Amount
                    </th>

                    <th className="px-5 py-3.5">
                      Payment
                    </th>

                    <th className="px-5 py-3.5">
                      Status
                    </th>

                    <th className="px-5 py-3.5">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-5 py-14 text-center text-sm text-slate-500"
                      >
                        Loading recent
                        orders...
                      </td>
                    </tr>
                  ) : !recentOrders.length ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-5 py-14 text-center"
                      >
                        <ShoppingBag className="mx-auto h-8 w-8 text-slate-300" />

                        <p className="mt-3 text-sm font-semibold text-slate-600">
                          No recent orders
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          New orders will
                          appear here.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map(
                      (order) => {
                        const isBankTransfer =
                          order.paymentMethod ===
                          "bank_transfer";

                        const PaymentIcon =
                          isBankTransfer
                            ? Landmark
                            : CreditCard;

                        return (
                          <tr
                            key={
                              order._id
                            }
                            className="transition hover:bg-slate-50/60"
                          >
                            <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                              {order.orderNumber ||
                                "—"}
                            </td>

                            <td className="px-5 py-4">
                              <p className="text-sm font-semibold text-slate-700">
                                {order
                                  .customer
                                  ?.fullName ||
                                  "Unknown"}
                              </p>
                            </td>

                            <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                              {formatMoney(
                                order.totalAmount,
                                order.currency ||
                                  summary.currency ||
                                  "AED"
                              )}
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex items-center gap-2 text-sm capitalize text-slate-600">
                                <PaymentIcon className="h-4 w-4 text-slate-400" />

                                {order.paymentMethod
                                  ?.replaceAll(
                                    "_",
                                    " "
                                  ) ||
                                  "—"}
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${getStatusClass(
                                  order.orderStatus
                                )}`}
                              >
                                {formatStatus(
                                  order.orderStatus
                                )}
                              </span>
                            </td>

                            <td className="px-5 py-4 text-sm text-slate-500">
                              {formatDate(
                                order.createdAt
                              )}
                            </td>
                          </tr>
                        );
                      }
                    )
                  )}
                </tbody>
              </table>
            </div>
          </section>

    
        </div>
      </main>
    </div>
  );
}