import { Component } from "react";
import { useUiText } from "../../locales/ui";
function RecoveryScreen() {
  const ui = useUiText();
  return (
    <main className="container section empty-state">
      <h1>{ui("Something interrupted this page.")}</h1>
      <p>
        {ui(
          "Your server-saved examination answers remain stored. Reload to recover your session.",
        )}
      </p>
      <button className="button" onClick={() => window.location.reload()}>
        {ui("Reload page")}
      </button>
      <a
        className="text-link"
        style={{ display: "block", marginTop: 20 }}
        href="/"
      >
        {ui("Return to Exam Guru")}
      </a>
    </main>
  );
}
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return <RecoveryScreen />;
    return this.props.children;
  }
}
