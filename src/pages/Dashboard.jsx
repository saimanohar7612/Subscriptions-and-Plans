import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";
import AccountPanel from "../components/AccountPanel";
import Header from "../components/Header";
import PlanExplorer from "../components/PlanExplorer";
import StatusStrip from "../components/StatusStrip";
import SubscriptionHistory from "../components/SubscriptionHistory";
import SubscriptionLogs from "../components/SubscriptionLogs";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { token, user, signOut } = useAuth();
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [logs, setLogs] = useState([]);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [planError, setPlanError] = useState("");
  const [loading, setLoading] = useState(false);

  const activeSubscription = useMemo(
    () => subscriptions.find((item) => item.status === "ACTIVE"),
    [subscriptions]
  );
  const activeSubscriptions = useMemo(
    () => subscriptions.filter((item) => item.status === "ACTIVE"),
    [subscriptions]
  );

  useEffect(() => {
    loadPlans("");
  }, []);

  useEffect(() => {
    if (token) {
      loadAccountData();
    } else {
      setSubscriptions([]);
      setLogs([]);
      setMessage("");
      setLoading(false);
    }
  }, [token]);

  async function request(path, options = {}) {
    return apiRequest(path, options, token);
  }

  function normalizePlans(planData) {
    return planData.map((plan) => {
      if (plan.name === "6 Months Plan") {
        return { ...plan, price: 899 };
      }
      if (plan.name === "Yearly Plan") {
        return { ...plan, price: 2999 };
      }
      return plan;
    });
  }

  async function loadPlans(value = query) {
    const path = value.trim() ? `/plans/search?q=${encodeURIComponent(value.trim())}` : "/plans";
    try {
      const data = await request(path);
      if (!Array.isArray(data)) {
        throw new Error("Plans response was not a list.");
      }
      setPlans(normalizePlans(data));
      setPlanError("");
    } catch (error) {
      setPlanError(error.message);
    }
  }

  async function loadAccountData() {
    const [subscriptionData, logData] = await Promise.all([
      request("/subscriptions"),
      request("/subscriptions/logs")
    ]);
    setSubscriptions(subscriptionData);
    setLogs(logData);
  }

  async function choosePlan(planId) {
    if (!token) {
      setMessage("Please sign in before selecting a plan.");
      return;
    }
    setLoading(true);
    try {
      const hasActive = Boolean(activeSubscription);
      await request(hasActive ? "/subscriptions/change" : "/subscriptions", {
        method: hasActive ? "PUT" : "POST",
        body: JSON.stringify({ planId })
      });
      await loadAccountData();
      setMessage(hasActive ? "Plan changed successfully." : "Subscription activated.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function cancelPlan() {
    setLoading(true);
    try {
      await request("/subscriptions/cancel", { method: "PUT" });
      await loadAccountData();
      setMessage("Subscription cancelled.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSignOut() {
    signOut();
    setSubscriptions([]);
    setLogs([]);
    setMessage("");
    setLoading(false);
  }

  function searchPlans(event) {
    event.preventDefault();
    loadPlans();
  }

  return (
    <main className="app-shell">
      <Header user={user} onSignOut={handleSignOut} />
      <StatusStrip planCount={plans.length} activeSubscription={activeSubscription} />

      <section className="workspace-grid">
        <AccountPanel
          user={user}
          activeSubscription={activeSubscription}
          loading={loading}
          message={message}
          onCancelPlan={cancelPlan}
        />
        <PlanExplorer
          plans={plans}
          query={query}
          error={planError}
          activeSubscription={activeSubscription}
          loading={loading}
          onQueryChange={setQuery}
          onSearch={searchPlans}
          onChoosePlan={choosePlan}
        />
      </section>

      <section className="history-band">
        <SubscriptionHistory subscriptions={activeSubscriptions} />
        <SubscriptionLogs logs={logs} />
      </section>

      <footer className="site-footer">
        <span>@done by our team</span>
      </footer>
    </main>
  );
}
