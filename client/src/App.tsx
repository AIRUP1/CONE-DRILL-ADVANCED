import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import LandingPage from "./pages/LandingPage";
import Pricing from "./pages/Pricing";
import DrillsIntelligence from "@/pages/DrillsIntelligence";
import FootworkKing from "@/pages/FootworkKing";
import SocialVideoLinks from "@/pages/SocialVideoLinks";
import Documents from "@/pages/Documents";
import MediaGallery from "@/pages/MediaGallery";
import AICoach from "@/pages/AICoach";
import SupabaseDashboard from "@/pages/SupabaseDashboard";
import HudlImporter from "@/pages/HudlImporter";
import CoachesCourses from "@/pages/CoachesCourses";
import PreventativeInjuries from "@/pages/PreventativeInjuries";
import Hydration from "@/pages/Hydration";
import AnatomyExplorer from "@/pages/AnatomyExplorer";
import PerformanceTimer from "@/pages/PerformanceTimer";
import SportAssessment from "@/pages/SportAssessment";
import TeamPerformance from "@/pages/TeamPerformance";
import AthleteProfile from "@/pages/AthleteProfile";
import VideoAnalysis from "@/pages/VideoAnalysis";
import ShoeStore from "@/pages/ShoeStore";
import SubscriptionManage from "@/pages/SubscriptionManage";
import StrengthConditioning from "@/pages/StrengthConditioning";
import ExerciseLibrary from "@/pages/ExerciseLibrary";
import WorkoutBuilder from "@/pages/WorkoutBuilder";
import ProgramBuilder from "@/pages/ProgramBuilder";
import AdminPanel from "@/pages/AdminPanel";
import UserActivityLog from "@/pages/UserActivityLog";
import PaymentMethods from "@/pages/PaymentMethods";
import CampLocations from "@/pages/CampLocations";
import DrillGuide from "@/pages/DrillGuide";
import RaceAnimator from "@/pages/RaceAnimator";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={LandingPage} />
      <Route path={"/simulator"} component={Home} />
      <Route path={"/pricing"} component={Pricing} />
      <Route path={"/drills"} component={DrillsIntelligence} />
      <Route path={"/footwork-king"} component={FootworkKing} />
      <Route path={"/video-links"} component={SocialVideoLinks} />
      <Route path={"/documents"} component={Documents} />
      <Route path={"/media-gallery"} component={MediaGallery} />
      <Route path={"/ai-coach"} component={AICoach} />
      <Route path={"/supabase"} component={SupabaseDashboard} />
      <Route path={"/hudl"} component={HudlImporter} />
      <Route path={"/courses"} component={CoachesCourses} />
      <Route path={"/injuries"} component={PreventativeInjuries} />
      <Route path={"/hydration"} component={Hydration} />
      <Route path={"/anatomy"} component={AnatomyExplorer} />
      <Route path={"/performance"} component={PerformanceTimer} />
      <Route path={"/assessment"} component={SportAssessment} />
      <Route path={"/team-performance"} component={TeamPerformance} />
      <Route path={"/profile"} component={AthleteProfile} />
      <Route path={"/video-analysis"} component={VideoAnalysis} />
      <Route path={"/shoe-store"} component={ShoeStore} />
      <Route path={"/subscription"} component={SubscriptionManage} />
      <Route path={"/strength-conditioning"} component={StrengthConditioning} />
      <Route path={"/strength-conditioning/exercises"} component={ExerciseLibrary} />
      <Route path={"/strength-conditioning/workouts"} component={WorkoutBuilder} />
      <Route path={"/strength-conditioning/programs"} component={ProgramBuilder} />
      <Route path={"/admin"} component={AdminPanel} />
      <Route path={"/activity"} component={UserActivityLog} />
      <Route path={"/payment-methods"} component={PaymentMethods} />
      <Route path={"/camps"} component={CampLocations} />
      <Route path={"/drill-guide"} component={DrillGuide} />
      <Route path={"/race-animator"} component={RaceAnimator} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
