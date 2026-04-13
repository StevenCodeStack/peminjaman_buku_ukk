"use client";
import Link from "next/link";
import { BookOpen, ArrowRight, Library, User, LogIn } from "lucide-react";

interface LandingPageProps {
  user: {
    id: string;
    name: string;
    type: string;
  } | null;
}

const LandingPage = ({ user }: LandingPageProps) => {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 text-center">
          <div className="mx-auto max-w-3xl">
            <h1 className="mb-6 text-4xl font-bold text-gray-900 md:text-6xl">
              Discover Your Next
              <span className="block">Great Read</span>
            </h1>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-600">
              Browse thousands of books, borrow with ease, and dive into worlds
              of imagination. Join our library community today.
            </p>
            <div className="flex justify-center gap-4">
              {!user ? (
                // Guest sees "Get Started" button
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-6 py-3 text-white transition-colors hover:bg-gray-800"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                // Logged in user sees "Go to Dashboard"
                <Link
                  href={user.type === "admin" ? "/admin" : "/user"}
                  className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-6 py-3 text-white transition-colors hover:bg-gray-800"
                >
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <Link
                href="/books"
                className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-6 py-3 text-gray-700 transition-colors hover:bg-gray-50"
              >
                <BookOpen className="h-4 w-4" />
                Browse Books
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">
              Simple & Easy to Use
            </h2>
            <p className="mx-auto max-w-2xl text-gray-600">
              Everything you need to manage your reading journey in one place
            </p>
          </div>
          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
            <FeatureCard
              icon={BookOpen}
              title="Browse Collection"
              description="Explore our extensive catalog of books across all genres"
            />
            <FeatureCard
              icon={User}
              title="Easy Borrowing"
              description="Borrow books with one click and track your reading history"
            />
            <FeatureCard
              icon={ArrowRight}
              title="Quick Returns"
              description="Request returns seamlessly and manage your borrowed books"
            />
          </div>
        </div>
      </section>

      {/* Stats Section - Optional but nice */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8 text-center md:grid-cols-4">
            <StatCard number="5000+" label="Books" />
            <StatCard number="1000+" label="Active Readers" />
            <StatCard number="50+" label="Genres" />
            <StatCard number="24/7" label="Online Access" />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="mx-auto max-w-2xl">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">
              Ready to Start Reading?
            </h2>
            <p className="mb-8 text-gray-600">
              Join thousands of readers who already use LibraryApp to discover
              and borrow their favorite books.
            </p>
            {!user ? (
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-6 py-3 text-white transition-colors hover:bg-gray-800"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href={user.type === "admin" ? "/admin" : "/user"}
                className="inline-flex items-center gap-2 rounded-md bg-gray-900 px-6 py-3 text-white transition-colors hover:bg-gray-800"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

// Feature Card Component
const FeatureCard = ({
  icon: Icon,
  title,
  description,
}: {
  icon: any;
  title: string;
  description: string;
}) => {
  return (
    <div className="p-6 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center">
        <Icon className="h-8 w-8 text-gray-700" />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ number, label }: { number: string; label: string }) => {
  return (
    <div>
      <div className="text-3xl font-bold text-gray-900">{number}</div>
      <div className="mt-1 text-sm text-gray-500">{label}</div>
    </div>
  );
};

export default LandingPage;
