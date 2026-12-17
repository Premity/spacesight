import { HashRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import AnalyzePage from "./pages/AnalyzePage";
import ResultsPage from "./pages/ResultsPage";
import { AppProvider } from "./context/AppProvider";
import { GuideProvider } from "./demo/GuideProvider";
import StarField from "./components/ui/StarField";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

function App() {
  return (
    <AppProvider>
      <GuideProvider>
        <StarField />
        <HashRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/analyze" element={<AnalyzePage />} />
            <Route path="/results" element={<ResultsPage />} />
          </Routes>
          <Footer />
        </HashRouter>
      </GuideProvider>
    </AppProvider>
  );
}

export default App;
