export default function SubscriptionHistory({ subscriptions }) {
  return (
    <div>
      <h2>My Active Plans</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Plan</th>
              <th>Status</th>
              <th>Start</th>
              <th>Renewal</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((item) => (
              <tr key={item.id}>
                <td>{item.plan.name}</td>
                <td>{item.status}</td>
                <td>{item.startDate}</td>
                <td>{item.renewalDate}</td>
              </tr>
            ))}
            {subscriptions.length === 0 && <tr><td colSpan="4">No active plans for this user.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
