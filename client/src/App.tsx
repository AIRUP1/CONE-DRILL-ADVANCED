import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Analyze from "./pages/Analyze";
import Results from "./pages/Results";
import History from "./pages/History";
import ConeDrills from "./pages/ConeDrills";
import TrainingVideos from "./pages/TrainingVideos";
import MultiAnalysis from "./pages/MultiAnalysis";
import BiomechanicsSearch from "./pages/BiomechanicsSearch";
import Resources from "./pages/Resources";
import ExRxDatabase from "./pages/ExRxDatabase";
import SportBiomechanics from "./pages/SportBiomechanics";
import Principles from "./pages/Principles";
import NavBar from "./components/NavBar";

function Router() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <NavBar />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/analyze" component={Analyze} />
        <Route path="/results/:id" component={Results} />
        <Route path="/history" component={History} />
        <Route path="/cone-drills" component={ConeDrills} />
        <Route path="/training-videos" component={TrainingVideos} />
        <Route path="/multi-analysis" component={MultiAnalysis} />
        <Route path="/biomechanics-search" component={BiomechanicsSearch} />
        <Route path="/resources" component={Resources} />
        <Route path="/exrx" component={ExRxDatabase} />
        <Route path="/biomechanics" component={SportBiomechanics} />
        <Route path="/principles" component={Principles} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster
            theme="dark"
            toastOptions={{
              style: {
                background: "oklch(0.10 0.015 260)",
                border: "1px solid oklch(0.18 0.02 260)",
                color: "oklch(0.97 0.005 260)",
              },
            }}
          />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
