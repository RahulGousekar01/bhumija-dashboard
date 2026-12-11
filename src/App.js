import React, { useEffect, useState } from "react";

import { DashboardProvider } from "./context/DashboardContext";

import Header from "./components/Header/Header";
import Sidebar from "./components/Sidebar/Sidebar";
import Footer from "./components/Footer/Footer";

import DashboardFilters from "./components/DashboardFilters/DashboardFilters";
import DashboardOverview from "./components/DashboardOverview/DashboardOverview";
import StockSummary from "./components/StockSummary/StockSummary";
import OreProcessing from "./components/OreProcessing/OreProcessing";
import DumpsSummary from "./components/DumpsSummary/DumpsSummary";
import PaymentSummary from "./components/PaymentSummary/PaymentSummary";
import PermitOverview from "./components/PermitOverview/PermitOverview";
import OperationsOverview from "./components/OperationsOverview/OperationsOverview";
import MasterData from "./components/MasterData/MasterData";
import AlertActivity from "./components/AlertActivity/AlertActivity";
import RouteApplication from "./components/RouteApplication/RouteApplication";

import "./styles.css";

const PAGES = ["dashboard", "route-application"];
const pageFromHash = () => {
  const page = window.location.hash.replace(/^#\/?/, "");
  return PAGES.includes(page) ? page : "dashboard";
};

function Dashboard() {
  // Hash routing keeps a refreshed or shared link on the same page (works on Vercel without rewrites).
  const [page, setPage] = useState(pageFromHash);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = (next) => {
    window.location.hash = next === "dashboard" ? "" : `/${next}`;
    setPage(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="app-shell">
      <Header />

      <div className="app-body">
        <Sidebar page={page} onNavigate={navigate} />

        <main className="main-content">
          {page === "route-application" ? (
            <RouteApplication />
          ) : (
            <>
          <DashboardFilters />

          <DashboardOverview />

          <StockSummary />

          <OreProcessing />

          <DumpsSummary />

          <PaymentSummary />

          <PermitOverview />

          <OperationsOverview />

          <MasterData />

          <AlertActivity />
            </>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <DashboardProvider>
      <Dashboard />
    </DashboardProvider>
  );
}

export default App;
