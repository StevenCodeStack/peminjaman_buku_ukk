"use client";
import React, { useState } from "react";
import {
  BookOpen,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
  Library,
  Calendar,
  User,
  Mail,
  BookMarked,
  TrendingUp,
  History,
  LogOut,
  Home,
  BookCheck,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface UserDashboardProps {
  userData: {
    user: {
      id: string;
      name: string;
      email: string;
      type: string;
      confirmed: boolean;
    };
    currentBorrowings: any[];
    borrowingHistory: any[];
    pendingReturns: number;
    approvedReturns: number;
    rejectedReturns: number;
    overdueCount: number;
    totalBorrowed: number;
    favoriteBooks: any[];
    recentActivity: any[];
    availableBooksCount: number;
  };
}

const UserDashboard = ({ userData }: UserDashboardProps) => {
  const [activeTab, setActiveTab] = useState<"current" | "history">("current");

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Header */}
        <div className="mb-8 rounded-2xl bg-white p-6 shadow-lg">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600">
                <User className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Welcome back, {userData.user.name}!
                </h1>
                <div className="mt-1 flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-600">{userData.user.email}</span>
                  {userData.user.confirmed ? (
                    <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                      Verified
                    </span>
                  ) : (
                    <span className="ml-2 rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700">
                      Pending Verification
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Link
                href="/user/dashboard/borrow"
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
              >
                <Library className="h-4 w-4" />
                Browse Books
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Currently Reading"
            value={userData.currentBorrowings.length}
            icon={BookOpen}
            color="bg-blue-500"
            subtitle="Active borrowings"
          />
          <StatCard
            title="Books Borrowed"
            value={userData.totalBorrowed}
            icon={BookMarked}
            color="bg-green-500"
            subtitle="All time"
          />
          <StatCard
            title="Overdue Books"
            value={userData.overdueCount}
            icon={AlertCircle}
            color="bg-red-500"
            subtitle="Need attention"
          />
          <StatCard
            title="Pending Returns"
            value={userData.pendingReturns}
            icon={Clock}
            color="bg-yellow-500"
            subtitle="Awaiting approval"
          />
        </div>

        {/* Second Row Stats */}
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <StatCardSmall
            title="Approved Returns"
            value={userData.approvedReturns}
            icon={CheckCircle}
            color="text-green-600"
            bgColor="bg-green-100"
          />
          <StatCardSmall
            title="Rejected Returns"
            value={userData.rejectedReturns}
            icon={XCircle}
            color="text-red-600"
            bgColor="bg-red-100"
          />
          <StatCardSmall
            title="Books Available"
            value={userData.availableBooksCount}
            icon={Library}
            color="text-purple-600"
            bgColor="bg-purple-100"
          />
        </div>

        {/* Tabs for Borrowings */}
        <div className="overflow-hidden rounded-xl bg-white shadow-lg">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab("current")}
                className={`px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === "current"
                    ? "border-b-2 border-blue-600 text-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Current Borrowings ({userData.currentBorrowings.length})
              </button>
              <button
                onClick={() => setActiveTab("history")}
                className={`px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === "history"
                    ? "border-b-2 border-blue-600 text-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Borrowing History
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === "current" ? (
              userData.currentBorrowings.length === 0 ? (
                <EmptyState
                  title="No active borrowings"
                  message="You haven't borrowed any books yet. Browse our collection and start reading!"
                  actionText="Browse Books"
                  actionLink="/books"
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {userData.currentBorrowings.map((borrowing) => {
                    const isOverdue =
                      new Date(borrowing.expiredDate) < new Date();
                    const daysLeft = Math.floor(
                      (new Date(borrowing.expiredDate).getTime() -
                        new Date().getTime()) /
                        (1000 * 60 * 60 * 24),
                    );

                    return (
                      <div
                        key={borrowing.id}
                        className="rounded-lg border p-4 transition-shadow hover:shadow-md"
                      >
                        <div className="mb-3 flex items-start justify-between">
                          <div className="rounded-lg bg-blue-100 p-2">
                            <BookOpen className="h-5 w-5 text-blue-600" />
                          </div>
                          {isOverdue ? (
                            <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                              Overdue
                            </span>
                          ) : (
                            <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                              {daysLeft} days left
                            </span>
                          )}
                        </div>

                        <h3 className="mb-1 font-semibold text-gray-900">
                          {borrowing.book.title}
                        </h3>
                        <p className="mb-2 text-sm text-gray-600">
                          by {borrowing.book.author}
                        </p>

                        <div className="mb-4 space-y-1 text-sm text-gray-500">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3" />
                            <span>
                              Borrowed:{" "}
                              {new Date(
                                borrowing.createdAt,
                              ).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-3 w-3" />
                            <span>
                              Due:{" "}
                              {new Date(
                                borrowing.expiredDate,
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <Link
                          href="/user/dashboard/return"
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2 text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                        >
                          Request Return
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )
            ) : userData.borrowingHistory.length === 0 ? (
              <EmptyState
                title="No borrowing history"
                message="You haven't borrowed any books yet."
                actionText="Browse Books"
                actionLink="/books"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                        Book
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                        Borrowed Date
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                        Returned Date
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {userData.borrowingHistory.map((history) => (
                      <tr
                        key={history.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium text-gray-900">
                              {history.book.title}
                            </p>
                            <p className="text-sm text-gray-500">
                              by {history.book.author}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {new Date(history.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {history.returnedAt
                            ? new Date(history.returnedAt).toLocaleDateString()
                            : "-"}
                        </td>
                        <td className="px-4 py-3">
                          {history.returnconfirmation?.[0]?.confirm === true ? (
                            <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                              Approved
                            </span>
                          ) : history.returnconfirmation?.[0]?.confirm ===
                            false ? (
                            <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">
                              Rejected
                            </span>
                          ) : (
                            <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs text-yellow-700">
                              Returned
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Favorite Books & Recent Activity */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Favorite Books */}
          <div className="rounded-xl bg-white p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Your Favorite Books
              </h2>
              <TrendingUp className="h-5 w-5 text-gray-400" />
            </div>
            {userData.favoriteBooks.length === 0 ? (
              <p className="py-8 text-center text-gray-500">
                You haven't borrowed any books yet.
              </p>
            ) : (
              <div className="space-y-4">
                {userData.favoriteBooks.map((book, index) => (
                  <div
                    key={book.id}
                    className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {book.title}
                        </p>
                        <p className="text-sm text-gray-500">{book.author}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {book.borrowCount}
                      </p>
                      <p className="text-xs text-gray-500">times</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="rounded-xl bg-white p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Recent Activity
              </h2>
              <History className="h-5 w-5 text-gray-400" />
            </div>
            {userData.recentActivity.length === 0 ? (
              <p className="py-8 text-center text-gray-500">
                No recent activity.
              </p>
            ) : (
              <div className="space-y-4">
                {userData.recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 rounded-lg bg-gray-50 p-3"
                  >
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-green-100">
                      {activity.returned ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <BookOpen className="h-4 w-4 text-blue-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">
                        {activity.returned
                          ? `Returned "${activity.book.title}"`
                          : `Borrowed "${activity.book.title}"`}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {new Date(activity.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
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
  subtitle: string;
}) => {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
          <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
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

const EmptyState = ({
  title,
  message,
  actionText,
  actionLink,
}: {
  title: string;
  message: string;
  actionText: string;
  actionLink: string;
}) => {
  return (
    <div className="py-12 text-center">
      <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
        <Library className="h-10 w-10 text-gray-400" />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-gray-900">{title}</h3>
      <p className="mb-6 text-gray-500">{message}</p>
      <Link
        href={actionLink}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
      >
        {actionText}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
};

export default UserDashboard;
