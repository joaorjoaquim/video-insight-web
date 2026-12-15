import { DocumentSection } from "../components/landing/document-section";
import { FreeSection } from "../components/landing/free-section";
import { HeroSection } from "../components/landing/hero-section";
import { RecordedResult } from "../components/landing/recorded-result";
import { VideoLine } from "../components/landing/video-line";
import { LandingEffects } from "../components/landing/landing-effects";
import { LandingExample } from "../components/landing/example-provider";
import { LandingFooter } from "../components/landing/landing-footer";
import { LandingHeader } from "../components/landing/landing-header";
import { LandingPlayer } from "../components/landing/landing-player";
import { LastSection } from "../components/landing/last-section";
import { MapDrawings } from "../components/landing/map-drawings";
import { MapSection } from "../components/landing/map-section";
import { ProofSection } from "../components/landing/proof-section";
import { QuestionsSection } from "../components/landing/questions-section";
import { TranscriptSection } from "../components/landing/transcript-section";
import { UsesSection } from "../components/landing/uses-section";
import { ScrollToTop } from "../components/ui/scroll-to-top";
import { ANALYSIS, PASSAGE, VIDEO } from "../content/landing-example";
import { DEFAULT_LOCALE } from "../lib/i18n/config";
import { JsonLd } from "./components/JsonLd";
import "./landing.css";

const analysis = ANALYSIS[DEFAULT_LOCALE];

export default function LandingPage() {
  return (
    <LandingExample
      video={VIDEO}
      passage={PASSAGE}
      analysis={analysis}
      drawings={<MapDrawings mindMap={analysis.mindMap} openingSeconds={VIDEO.openingSeconds} />}
    >
      <LandingPlayer>
        <div className="landing">
          <LandingHeader />
          <main id="main">
            <HeroSection />
            <VideoLine />
            <RecordedResult />
            <MapSection />
            <ProofSection />
            <TranscriptSection />
            <DocumentSection />
            <div className="landing-width landing-section landing-pair">
              <UsesSection />
              <FreeSection />
            </div>
            <QuestionsSection />
            <LastSection />
          </main>
          <LandingFooter />
        </div>
      </LandingPlayer>
      <ScrollToTop />
      <LandingEffects />
      <JsonLd />
    </LandingExample>
  );
}
