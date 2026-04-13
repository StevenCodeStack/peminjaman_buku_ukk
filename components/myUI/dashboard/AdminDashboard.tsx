"use client";
import React from "react";
import {
  BookOpen,
  Users,
  Library,
  Calendar,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
  BookMarked,
  UserPlus,
  Activity,
  BarChart3,
  UserCheck,
  BookCheck,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import Link from "next/link";

interface DashboardStats {
  totalBooks: number;
  totalUsers: number;
  totalTransactions: number;
  activeTransactions: number;
  returnedTransactions: number;
  pendingReturns: number;
  approvedReturns: number;
  rejectedReturns: number;
  overdueTransactions: number;
  availableBooks: number;
  borrowedBooks: number;
  recentTransactions: any[];
  popularBooks: any[];
  usersWithMostBorrows: any[];
  monthlyData: { month: string; transactions: number }[];
}

const AdminDashboard = ({ stats }: { stats: DashboardStats }) => {
  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-1 text-gray-600">
            Welcome back! Here's what's happening in your library today.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/dashboard/book"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
          >
            <UserPlus className="h-4 w-4" />
            Add Book
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Books"
          value={stats.totalBooks}
          icon={Library}
          color="bg-blue-500"
        />
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
          color="bg-green-500"
        />
        <StatCard
          title="Active Borrowings"
          value={stats.activeTransactions}
          icon={BookOpen}
          color="bg-orange-500"
          subtitle={`${stats.borrowedBooks} books borrowed`}
        />
        <StatCard
          title="Overdue Books"
          value={stats.overdueTransactions}
          icon={AlertCircle}
          color="bg-red-500"
          subtitle="Need attention"
        />
      </div>

      {/* Second Row Stats */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCardSmall
          title="Available Books"
          value={stats.availableBooks}
          icon={BookCheck}
          color="text-green-600"
          bgColor="bg-green-100"
        />
        <StatCardSmall
          title="Borrowed Books"
          value={stats.borrowedBooks}
          icon={BookMarked}
          color="text-orange-600"
          bgColor="bg-orange-100"
        />
        <StatCardSmall
          title="Pending Returns"
          value={stats.pendingReturns}
          icon={Clock}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
        />
        <StatCardSmall
          title="Total Transactions"
          value={stats.totalTransactions}
          icon={Activity}
          color="text-purple-600"
          bgColor="bg-purple-100"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Transactions Chart */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Monthly Transactions
            </h2>
            <BarChart3 className="h-5 w-5 text-gray-400" />
          </div>
          <div className="h-64">
            <MonthlyChart data={stats.monthlyData} />
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Popular Books
            </h2>
            <Link
              href="/admin/dashboard/book"
              className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {stats.popularBooks.map((book, index) => (
              <div key={book.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{book.title}</p>
                    <p className="text-sm text-gray-500">{book.author}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {book.borrowCount}
                  </p>
                  <p className="text-xs text-gray-500">borrows</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Third Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Most Active Users */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Most Active Users
            </h2>
            <Link
              href="/admin/dashboard/user"
              className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {stats.usersWithMostBorrows.map((user, index) => (
              <div key={user.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 font-semibold text-green-600">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {user.borrowCount}
                  </p>
                  <p className="text-xs text-gray-500">books borrowed</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Return Confirmation Stats */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Return Confirmations
          </h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {stats.approvedReturns}
              </p>
              <p className="text-sm text-gray-500">Approved</p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {stats.rejectedReturns}
              </p>
              <p className="text-sm text-gray-500">Rejected</p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100">
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {stats.pendingReturns}
              </p>
              <p className="text-sm text-gray-500">Pending</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Transactions
          </h2>
          <Link
            href="/admin/transactions"
            className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                  User
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                  Book
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                  Borrowed Date
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                  Expired Date
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {stats.recentTransactions.map((transaction) => (
                <tr key={transaction.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-900">
                        {transaction.user.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {transaction.user.email}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-900">
                        {transaction.book.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        {transaction.book.author}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        new Date(transaction.expiredDate) < new Date() &&
                        !transaction.returned
                          ? "font-medium text-red-600"
                          : "text-gray-600"
                      }
                    >
                      {new Date(transaction.expiredDate).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {transaction.returned ? (
                      <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                        Returned
                      </span>
                    ) : new Date(transaction.expiredDate) < new Date() ? (
                      <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                        Overdue
                      </span>
                    ) : (
                      <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                        Active
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Stat Card Components
const StatCard = ({
  title,
  value,
  icon: Icon,
  color,
  subtitle,
}: {
  title: string;
  value: number;
  icon: any;
  color: string;
  subtitle?: string;
}) => {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-gray-500">{subtitle}</p>}
        </div>
        <div
          className={`h-12 w-12 ${color} flex items-center justify-center rounded-lg`}
        >
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );
};

const StatCardSmall = ({
  title,
  value,
  icon: Icon,
  color,
  bgColor,
}: {
  title: string;
  value: number;
  icon: any;
  color: string;
  bgColor: string;
}) => {
  return (
    <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
      <div
        className={`h-10 w-10 ${bgColor} flex items-center justify-center rounded-lg`}
      >
        <Icon className={`h-5 w-5 ${color}`} />
      </div>
    </div>
  );
};

// Simple Monthly Chart Component
const MonthlyChart = ({
  data,
}: {
  data: { month: string; transactions: number }[];
}) => {
  const maxValue = Math.max(...data.map((d) => d.transactions), 1);

  return (
    <div className="flex h-full items-end gap-4">
      {data.map((item) => (
        <div
          key={item.month}
          className="flex flex-1 flex-col items-center gap-2"
        >
          <div
            className="w-full rounded-t-lg bg-blue-200 transition-all duration-500 hover:bg-blue-200"
            style={{
              height: `${(item.transactions / maxValue) * 200}px`,
              minHeight: "4px",
            }}
          >
            <div className="-mt-6 text-center text-xs font-medium text-blue-600 opacity-0 transition-opacity hover:opacity-100">
              {item.transactions}
            </div>
          </div>
          <p className="text-xs text-gray-500">{item.month}</p>
        </div>
      ))}
    </div>
  );
};

export default AdminDashboard;
