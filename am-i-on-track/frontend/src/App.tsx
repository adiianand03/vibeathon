import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import DayView from "./pages/DayView";
import SessionView from "./pages/SessionView";

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-indigo-500/30">
        <header className="border-b border-neutral-800 bg-neutral-950/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link to="/" className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent hover:opacity-80 transition-opacity">
              Am I On Track?
            </Link>
            <nav className="text-sm text-neutral-400">
              <span className="opacity-50">v0.1 Prototype</span>
            </nav>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-6 py-12">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/day/:dayId" element={<DayView />} />
            <Route path="/session/:sessionId" element={<SessionView />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
