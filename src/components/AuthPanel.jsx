import { LogIn, ShieldCheck, UserPlus, XCircle } from "lucide-react";

const billingLabels = {
  MONTHLY: "monthly billing",
  SIX_MONTHS: "6 months billing",
  YEARLY: "yearly billing"
};

export default function AuthPanel({
  authMode,
  authForm,
  activeSubscription,
  loading,
  message,
  onAuthModeChange,
  onAuthFormChange,
  onAuthSubmit,
  onCancelPlan
}) {
  return (
    <aside className="auth-panel">
      <div className="panel-heading">
        <ShieldCheck />
        <h2>Account Access</h2>
      </div>
      <div className="segmented">
        <button className={authMode === "login" ? "selected" : ""} onClick={() => onAuthModeChange("login")}>
          <LogIn size={16} /> Login
        </button>
        <button className={authMode === "register" ? "selected" : ""} onClick={() => onAuthModeChange("register")}>
          <UserPlus size={16} /> Register
        </button>
      </div>

      <form onSubmit={onAuthSubmit}>
        {authMode === "register" && (
          <label>
            Name
            <input value={authForm.name} onChange={(event) => onAuthFormChange({ ...authForm, name: event.target.value })} />
          </label>
        )}
        <label>
          Email
          <input value={authForm.email} onChange={(event) => onAuthFormChange({ ...authForm, email: event.target.value })} />
        </label>
        <label>
          Password
          <input
            type="password"
            value={authForm.password}
            onChange={(event) => onAuthFormChange({ ...authForm, password: event.target.value })}
          />
        </label>
        <button className="primary-button" disabled={loading}>
          {authMode === "login" ? <LogIn size={18} /> : <UserPlus size={18} />}
          {loading ? "Working..." : authMode === "login" ? "Login" : "Create account"}
        </button>
      </form>

      {message && <p className="message">{message}</p>}

      <div className="active-box">
        <h3>Active Subscription</h3>
        {activeSubscription ? (
          <>
            <strong>{activeSubscription.plan.name}</strong>
            <span>{billingLabels[activeSubscription.plan.billingCycle] || "billing"}</span>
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
