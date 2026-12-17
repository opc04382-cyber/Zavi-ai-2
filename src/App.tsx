import { useEffect, useState } from "react";
import { useQuery } from "@animaapp/playground-react-sdk";
import { Spacer } from "./sections/Spacer";
import { Navbar } from "./sections/Navbar";
import { HeroIntroduction } from "./sections/HeroIntroduction";
import { StonicCharacter } from "./sections/StonicCharacter";
import { TheyDidnTBuySection } from "./sections/TheyDidnTBuySection";
import { LifetimePlan } from "./sections/LifetimePlan";
import { FounderStory } from "./sections/FounderStory";
import { Faq } from "./sections/Faq";
import { Footer } from "./sections/Footer";
import { SuperAdminPanel } from "./components/admin/SuperAdminPanel";

function isSuperAdminHash() {
  return window.location.hash === "#super-admin";
}

export default function App() {
  const [showSuperAdmin, setShowSuperAdmin] = useState(isSuperAdminHash);
  const { data: systemSettings } = useQuery("SystemSettings", {
    orderBy: { updatedAt: "desc" },
    limit: 1,
  });

  useEffect(() => {
    const onHashChange = () => {
      setShowSuperAdmin(isSuperAdminHash());
    };

    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  useEffect(() => {
    const latest = systemSettings?.[0];

    if (!latest) {
      return;
    }

    document.title = `${latest.platformName} | ${latest.platformName} by Faizan Services`;
    document.documentElement.style.setProperty(
      "--brand-primary",
      latest.primaryColor,
    );
    document.documentElement.style.setProperty(
      "--brand-secondary",
      latest.secondaryColor,
    );
    document.documentElement.style.setProperty("--brand-bg", "#FFFFFF");
    document.documentElement.style.setProperty("--brand-text", "#000000");

    if (latest.faviconUrl) {
      const icon = document.querySelector(
        "link[rel='icon']",
      ) as HTMLLinkElement | null;

      if (icon) {
        icon.href = latest.faviconUrl;
      }
    }
  }, [systemSettings]);

  if (showSuperAdmin) {
    return (
      <SuperAdminPanel
        onExit={() => {
          window.location.hash = "#home";
        }}
      />
    );
  }

  return (
    <>
      {" "}
      <div>
        <div className="noise-bg" />
        <div className="text-black selection:bg-[rgba(0,191,255,0.25)] selection:text-black min-h-screen bg-transparent">
          <Spacer />
          <Navbar />
          <main>
            <HeroIntroduction />
            <StonicCharacter />
            <TheyDidnTBuySection />
            <LifetimePlan />
            <FounderStory />
            <Faq />
          </main>
          <Footer />
        </div>
      </div>{" "}
    </>
  );
}
