import { useState } from 'react';
import { Garden } from './components/Garden';
import { Controls } from './components/Controls';
import { FlowerPalette } from './components/FlowerPalette';
import { InfoSheet } from './components/InfoSheet';
import { LoadingScreen } from './components/LoadingScreen';
import { useAmbientAudio } from './hooks/useAmbientAudio';

export default function App() {
  const [loading, setLoading] = useState(true);
  useAmbientAudio();

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#162018] font-sans">
      <Garden onReady={() => setLoading(false)} />
      <Controls />
      <FlowerPalette />
      <InfoSheet />
      <LoadingScreen visible={loading} />
    </main>
  );
}
