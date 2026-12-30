import { Suspense, type ComponentType } from "react";
import { Navigate, createBrowserRouter, RouterProvider, useRouteError } from "react-router";
import { Loader2 } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import HomePage from "@/pages/HomePage";
import { isStaleBuildError, lazyPage, reloadForNewBuild } from "@/lib/staleBuild";

const simple = (name: keyof typeof import("@/pages/SimplePages")) =>
  lazyPage(() => import("@/pages/SimplePages").then((m) => ({ default: m[name] as ComponentType })));

const DivisionPage = lazyPage(() => import("@/pages/DivisionPage"));
const AboutPage = lazyPage(() => import("@/pages/AboutPage"));
const ProjectsPage = lazyPage(() => import("@/pages/ProjectsPage"));
const NewsPage = lazyPage(() => import("@/pages/NewsPage"));
const NewsArticlePage = lazyPage(() => import("@/pages/NewsArticlePage"));
const JoinPage = lazyPage(() => import("@/pages/JoinPage"));
const AdminPage = lazyPage(() => import("@/pages/AdminPage"));
const SlidesCheck = lazyPage(() => import("@/pages/SlidesCheck"));
const DivisionsPage = simple("DivisionsPage");
const PartnershipsPage = simple("PartnershipsPage");
const ContactPage = simple("ContactPage");
const PrivacyPage = simple("PrivacyPage");
const TermsPage = simple("TermsPage");
const CookiePage = simple("CookiePage");
const NotFoundPage = simple("NotFoundPage");

function PageLoader() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-white pt-[72px]" role="status" aria-label="Loading page">
      <Loader2 className="h-6 w-6 animate-spin text-royal" aria-hidden="true" />
    </div>
  );
}

function RouteError() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);
  // A page file from an older deploy: reload once to get the current site.
  if (isStaleBuildError(error) && reloadForNewBuild()) return <PageLoader />;
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-navy-900 px-6 text-center text-white">
      <h1 className="text-3xl font-semibold text-white">Something went wrong.</h1>
      <p className="text-white/70">Please refresh the page or return to the homepage.</p>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded bg-electric px-5 py-2.5 text-sm font-medium"
        >
          Refresh page
        </button>
        {/* A full page load, so the newest version of the site is fetched. */}
        <a href="/" className="rounded border border-white/30 px-5 py-2.5 text-sm font-medium">
          Back to home
        </a>
      </div>
    </div>
  );
}

const page = (Component: ComponentType) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

/**
 * Route map. Future portals (learning platform, client dashboard, admin)
 * mount as their own route trees, e.g. /learn/*, /portal/*, /admin/*.
 */
const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "about", element: page(AboutPage) },
      { path: "divisions", element: page(DivisionsPage) },
      { path: "divisions/:slug", element: page(DivisionPage) },
      { path: "projects", element: page(ProjectsPage) },
      { path: "news", element: page(NewsPage) },
      { path: "news/:slug", element: page(NewsArticlePage) },
      { path: "partnerships", element: page(PartnershipsPage) },
      { path: "careers", element: <Navigate to="/join" replace /> },
      { path: "join", element: page(JoinPage) },
      { path: "admin", element: page(AdminPage) },
      { path: "slides-check", element: page(SlidesCheck) },
      { path: "contact", element: page(ContactPage) },
      { path: "privacy-policy", element: page(PrivacyPage) },
      { path: "terms", element: page(TermsPage) },
      { path: "cookie-policy", element: page(CookiePage) },
      { path: "*", element: page(NotFoundPage) },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
