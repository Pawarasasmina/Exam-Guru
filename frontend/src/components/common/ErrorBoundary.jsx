import { Component } from "react";
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <main className="container section empty-state">
          <h1>Something interrupted this page.</h1>
          <p>
            Your server-saved examination answers remain stored. Reload to
            recover your session.
          </p>
          <button className="button" onClick={() => window.location.reload()}>
            Reload page
          </button>
          <a
            className="text-link"
            style={{ display: "block", marginTop: 20 }}
            href="/"
          >
            Return to Exam Guru
          </a>
        </main>
      );
    return this.props.children;
  }
}
