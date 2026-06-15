import {
  ArrowRightLeft,
  BadgeIndianRupee,
  Brain,
  Check,
  Image,
  MessageCircle,
  Sparkles,
  Tags
} from "lucide-react";

const billingLabels = {
  MONTHLY: "Monthly plan",
  SIX_MONTHS: "6 months plan",
  YEARLY: "Yearly plan"
};

function getBillingLabel(plan) {
  if (/6\s*months?/i.test(plan.name) || plan.tags.some((tag) => /6\s*months?/i.test(tag))) {
    return "6 months plan";
  }
  return billingLabels[plan.billingCycle] || "Plan";
}

function getPriceUnit(plan) {
  if (/6\s*months?/i.test(plan.name) || plan.tags.some((tag) => /6\s*months?/i.test(tag))) {
    return "INR / month for 6 months";
  }
  if (plan.billingCycle === "YEARLY" || /yearly|annual/i.test(plan.name)) {
    return "INR / year";
  }
  return "INR / month";
}

function formatInr(price) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(Number(price));
}

const featureIcons = [Sparkles, MessageCircle, Image, Brain, BadgeIndianRupee, Tags];

export default function PlanCard({ plan, activeSubscription, loading, onChoosePlan }) {
  const isCurrentPlan = activeSubscription?.plan?.id === plan.id;
  const isFeatured = isCurrentPlan || /plus|premium|popular/i.test(`${plan.name} ${plan.tags.join(" ")}`);
  const actionText = isCurrentPlan
    ? "Your current plan"
    : activeSubscription
      ? "Switch to plan"
      : "Subscribe";

  return (
    <article className={`plan-card${isFeatured ? " featured" : ""}`}>
      <div className="plan-card-top">
        <h3>{plan.name}</h3>
        <span className="billing-chip">{getBillingLabel(plan)}</span>
      </div>

      <div className="price">
        <span className="currency">Rs</span>
        <strong>{formatInr(plan.price)}</strong>
        <span className="price-unit">{getPriceUnit(plan)}</span>
        <small>inclusive of GST</small>
      </div>

      <p className="plan-lede">{plan.shortDescription}</p>

      <button className="primary-button plan-action" onClick={() => onChoosePlan(plan.id)} disabled={loading || isCurrentPlan}>
        <ArrowRightLeft size={18} />
        {actionText}
      </button>

      <p className="description">{plan.longDescription}</p>

      <ul>
        {plan.features.map((feature, index) => {
          const Icon = featureIcons[index % featureIcons.length] || Check;
          return (
            <li key={feature}><Icon size={18} /> {feature}</li>
          );
        })}
      </ul>

      <div className="tag-row">
        {plan.tags.map((tag) => <span key={tag}>{tag}</span>)}
      </div>
    </article>
  );
}
