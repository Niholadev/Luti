import React, { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ErrorBoundary } from "../components/common/ErrorBoundary";
import { Navbar } from "../components/navigation/Navbar";
import { Footer } from "../components/layout/Footer";
import { Custom404Page } from "../components/layout/Custom404Page";
import { RoamingCompanion } from "../components/character/RoamingCompanion";
import { HeroSection } from "../features/landing/HeroSection";
import { BentoPersonalityShowcase } from "../features/personality/BentoPersonalityShowcase";
import { MovementShowcaseSection } from "../features/behaviour/MovementShowcaseSection";
import { FeaturesSection } from "../features/productivity/FeaturesSection";
import { PersonalityEngineSection } from "../features/personality/PersonalityEngineSection";
import { PrivacySection } from "../features/landing/PrivacySection";
import { FinalCtaSection } from "../features/landing/FinalCtaSection";
import { AuthNoticeModal } from "../features/demo/AuthNoticeModal";
import { DemoAppModal } from "../features/demo/DemoAppModal";

function isNotFoundLocation() {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname;
  const hash = window.location.hash;
  const validPath = path === "/" || path === "/index.html";
  const is404Hash = hash === "#/404" || hash === "#/not-found";
  return !validPath || is404Hash;
}

export function App() {
  const [isNotFound, setIsNotFound] = useState(isNotFoundLocation);
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== "undefined" ? `${window.location.pathname}${window.location.hash}` : "/"
  );

  const [authModal, setAuthModal] = useState({ open: false, mode: "up" });
  const [demoModal, setDemoModal] = useState({ open: false, tab: "tasks" });

  useEffect(() => {
    const syncRoute = () => {
      setIsNotFound(isNotFoundLocation());
      setCurrentPath(`${window.location.pathname}${window.location.hash}`);
    };
    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  const navigateHome = () => {
    window.history.pushState(null, "", "/");
    setIsNotFound(false);
    setCurrentPath("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigate404 = () => {
    window.history.pushState(null, "", "/404");
    setIsNotFound(true);
    setCurrentPath("/404");
    window.scrollTo({ top: 0 });
  };

  const openDemo = (tab = "tasks") => {
    setAuthModal((prev) => ({ ...prev, open: false }));
    setDemoModal({ open: true, tab });
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        {isNotFound ? (
          <Custom404Page
            path={currentPath}
            onGoHome={navigateHome}
            onOpenDemo={() => openDemo("tasks")}
          />
        ) : (
          <div className="min-h-screen bg-[#101426] text-[#f5f7ff]">
            <Navbar
              onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
              onOpenDemo={() => openDemo("tasks")}
            />

            <main id="main-content">
              <HeroSection
                onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
                onOpenDemo={() => openDemo("tasks")}
              />
              <BentoPersonalityShowcase />
              <MovementShowcaseSection />
              <FeaturesSection onOpenDemoTab={(tab) => openDemo(tab)} />
              <PersonalityEngineSection />
              <PrivacySection />
              <FinalCtaSection
                onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
                onOpenDemo={() => openDemo("tasks")}
              />
            </main>

            <Footer
              onNavigate404={navigate404}
              onOpenDemo={() => openDemo("tasks")}
            />

            <RoamingCompanion />
          </div>
        )}

        <AuthNoticeModal
          open={authModal.open}
          mode={authModal.mode}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onProceedToDemo={() => openDemo("tasks")}
        />

        <DemoAppModal
          open={demoModal.open}
          activeTab={demoModal.tab}
          onTabChange={(tab) => setDemoModal((prev) => ({ ...prev, tab }))}
          onClose={() => setDemoModal((prev) => ({ ...prev, open: false }))}
        />
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
