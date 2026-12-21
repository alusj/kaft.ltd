import { lazy, Suspense, type ComponentType } from "react";
import { Navigate, createBrowserRouter, RouterProvider, useRouteError, Link } from "react-router";
import { Loader2 } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import HomePage from "@/pages/HomePage";

const simple = (name: keyof typeof import("@/pages/SimplePages")) =>
  lazy(() => import("@/pages/SimplePages").then((m) => ({ default: m[name] as ComponentType })));

const DivisionPage = lazy(() => import("@/pages/DivisionPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage"));
const NewsPage = lazy(() => import("@/pages/NewsPage"));
const NewsArticlePage = lazy(() => import("@/pages/NewsArticlePage"));
const JoinPage = lazy(() => import("@/pages/JoinPage"));
const AdminPage = lazy(() => import("@/pages/AdminPage"));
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
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-navy-900 px-6 text-center text-white">
      <h1 className="text-3xl font-semibold text-white">Something went wrong.</h1>
      <p className="text-white/70">Please refresh the page or return to the homepage.</p>
      <Link to="/" className="mt-2 rounded bg-electric px-5 py-2.5 text-sm font-medium">Back to home</Link>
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
