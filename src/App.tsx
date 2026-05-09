import { BrowserRouter, Route, Routes } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import RecipeView from "./components/RecipeView";
import FocusMode from "./components/FocusMode";
import { SettingsProvider } from "./lib/SettingsContext";

export default function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/recipe/:id" element={<RecipeView />} />
          <Route path="/recipe/:id/focus/:step" element={<FocusMode />} />
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  );
}
