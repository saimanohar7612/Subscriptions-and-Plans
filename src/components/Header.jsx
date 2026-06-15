import { Link } from "react-router-dom";

export default function Header({ user, onSignOut }) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">PS-23 Database Systems Project</p>
        <h1>PlanFlow Subscription Manager</h1>
      </div>
      <div className="session-box">
        {user ? (
          <>
            <span>{user.name}</span>
            <button className="ghost-button" onClick={onSignOut}>Sign out</button>
          </>
        ) : (
          <>
            <Link className="ghost-button" to="/signin">Sign in</Link>
            <Link className="ghost-button" to="/signup">Sign up</Link>
          </>
        )}
      </div>
    </header>
  );
}
