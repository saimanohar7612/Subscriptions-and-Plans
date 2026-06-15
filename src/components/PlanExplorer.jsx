import { Search, Sparkles } from "lucide-react";
import PlanCard from "./PlanCard";

export default function PlanExplorer({
  plans,
  query,
  error,
  activeSubscription,
  loading,
  onQueryChange,
  onSearch,
  onChoosePlan
}) {
  return (
    <section className="main-panel">
      <div className="search-row">
        <div>
          <div className="panel-heading compact">
            <Sparkles />
            <h2>Explore Plans</h2>
          </div>
          <p>Compare monthly, 6 months, and yearly plans in rupees.</p>
        </div>
        <form className="search-box" onSubmit={onSearch}>
          <Search size={18} />
          <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Find a plan by need" />
          <button>Search</button>
        </form>
      </div>

      {error && <p className="message plan-message">{error}</p>}

      <div className="plans-grid">
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            activeSubscription={activeSubscription}
            loading={loading}
            onChoosePlan={onChoosePlan}
          />
        ))}
        {plans.length === 0 && !error && (
          <div className="empty-plans">No plans matched your search.</div>
        )}
      </div>
    </section>
  );
}
