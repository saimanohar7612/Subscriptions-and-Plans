import { Link } from "react-router-dom";
import { ShieldCheck, XCircle } from "lucide-react";

const billingLabels = {
  MONTHLY: "monthly billing",
  SIX_MONTHS: "6 months billing",
  YEARLY: "yearly billing"
};

function getBillingLabel(plan) {
  if (/6\s*months?/i.test(plan.name)) {
    return "6 months billing";
  }
  return billingLabels[plan.billingCycle] || "billing";
}

export default function AccountPanel({ user, activeSubscription, loading, message, onCancelPlan }) {
  return (
    <aside className="auth-panel">
      <div className="panel-heading">
        <ShieldCheck />
        <h2>Account</h2>
      </div>

      {user ? (
        <div className="account-summary">
          <strong>{user.name}</strong>
          <span>{user.email}</span>
        </div>
      ) : (
        <div className="auth-links">
          <Link className="primary-button" to="/signin">Sign in</Link>
          <Link className="secondary-button" to="/signup">Create account</Link>
        </div>
      )}

      {message && <p className="message">{message}</p>}

      <div className="active-box">
        <h3>Active Subscription</h3>
        {activeSubscription ? (
          <>
            <strong>{activeSubscription.plan.name}</strong>
            <span>{getBillingLabel(activeSubscription.plan)}</span>
            <button className="danger-button" onClick={onCancelPlan} disabled={loading}>
              <XCircle size={16} /> Cancel
            </button>
          </>
        ) : (
          <span>No active plan selected</span>
        )}
      </div>
    </aside>
  );
}
