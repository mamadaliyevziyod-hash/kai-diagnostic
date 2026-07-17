import { NavigationProvider, useNavigation } from "@/lib/navigation";
import { AppDataProvider } from "@/lib/app-data";
import { AuthProvider } from "@/lib/auth";
import { LandingPage } from "@/pages/LandingPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { LoginPage } from "@/pages/LoginPage";
import { CompanySetupPage } from "@/pages/CompanySetupPage";
import { AssessmentPage } from "@/pages/AssessmentPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { AdminPage } from "@/pages/AdminPage";

function Router() {
  const { page } = useNavigation();

  switch (page) {
    case "register":
      return <RegisterPage />;
    case "login":
      return <LoginPage />;
    case "company-setup":
      return <CompanySetupPage />;
    case "assessment":
      return <AssessmentPage />;
    case "dashboard":
      return <DashboardPage />;
    case "admin":
      return <AdminPage />;
    case "landing":
    default:
      return <LandingPage />;
  }
}

function App() {
  return (
    <div className="min-h-screen bg-canvas font-body">
      <AuthProvider>
        <NavigationProvider>
          <AppDataProvider>
            <Router />
          </AppDataProvider>
        </NavigationProvider>
      </AuthProvider>
    </div>
  );
}

export default App;
