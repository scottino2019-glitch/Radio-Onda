import { RotateCcw } from 'lucide-react';
import {
  ContentDefaultTab,
  SidebarPosition,
  StudioSettings,
  StudioThemeId,
} from '../types/podcast';
import { ACCENT_PRESETS, STUDIO_THEMES } from '../utils/themeTokens';

interface StudioSettingsViewProps {
  settings: StudioSettings;
  onUpdateSettings: (patch: Partial<StudioSettings>) => void;
  onResetDemo: () => void;
  onGoToPreview: () => void;
}

export function StudioSettingsView({
  settings,
  onUpdateSettings,
  onResetDemo,
  onGoToPreview,
}: StudioSettingsViewProps) {
  return (
    <div className="max-w-[1120px] mx-auto space-y-6">
      <div className="bg-[#E8C568] border-2 border-[#102436] rounded-xl px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#141108]">
            Impostazioni dello Studio Radiofonico
          </h2>
          <p className="text-base font-semibold text-[#382E12] mt-0.5">
            Personalizza testata, colori, posizione dell&apos;elenco laterale e funzioni del lettore.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToPreview}
          className="px-4 py-2.5 rounded-lg bg-[#9E3B2B] hover:bg-[#822F21] text-[#F2F6FA] text-sm font-bold whitespace-nowrap cursor-pointer"
        >
          Vedi risultato in Anteprima →
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Column 1: Station Identity & Layout Controls */}
        <div className="space-y-6">
          <section className="bg-[#D8E6F2] border-2 border-[#102436] rounded-xl overflow-hidden">
            <div className="px-6 py-3.5 bg-[#8CB4D2] border-b-2 border-[#102436]">
              <h3 className="font-display text-lg font-bold text-[#0C1E2E]">
                1. Nome emittente e dettagli
              </h3>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-[15px] font-bold text-[#0C1E2E] mb-1.5">
                  Nome del Podcast / Stazione
                </label>
                <input
                  type="text"
                  value={settings.stationName}
                  onChange={(e) =>
                    onUpdateSettings({ stationName: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-lg bg-[#E8F1F8] border-2 border-[#102436] text-base font-bold text-[#0C1E2E] focus:outline-none focus:border-[#9E3B2B]"
                />
              </div>

              <div>
                <label className="block text-[15px] font-bold text-[#0C1E2E] mb-1.5">
                  Sottotitolo trasmissione
                </label>
                <input
                  type="text"
                  value={settings.stationTagline}
                  onChange={(e) =>
                    onUpdateSettings({ stationTagline: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-lg bg-[#E8F1F8] border-2 border-[#102436] text-base font-medium text-[#0C1E2E] focus:outline-none focus:border-[#9E3B2B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[15px] font-bold text-[#0C1E2E] mb-1.5">
                    Frequenza (es. 104.5 MHz)
                  </label>
                  <input
                    type="text"
                    value={settings.frequency}
                    onChange={(e) =>
                      onUpdateSettings({ frequency: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-lg bg-[#E8F1F8] border-2 border-[#102436] text-base font-bold text-[#0C1E2E] font-mono-tabular focus:outline-none focus:border-[#9E3B2B]"
                  />
                </div>
                <div>
                  <label className="block text-[15px] font-bold text-[#0C1E2E] mb-1.5">
                    Autore / Conduttore
                  </label>
                  <input
                    type="text"
                    value={settings.hostName}
                    onChange={(e) =>
                      onUpdateSettings({ hostName: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-lg bg-[#E8F1F8] border-2 border-[#102436] text-base font-medium text-[#0C1E2E] focus:outline-none focus:border-[#9E3B2B]"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="bg-[#D4EAE1] border-2 border-[#102436] rounded-xl overflow-hidden">
            <div className="px-6 py-3.5 bg-[#84BFA8] border-b-2 border-[#102436]">
              <h3 className="font-display text-lg font-bold text-[#0B241B]">
                2. Struttura e opzioni lettore
              </h3>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[15px] font-bold text-[#0B241B]">
                  Posizione elenco laterale
                </span>
                <div className="inline-flex rounded-lg p-1 bg-[#84BFA8] border-2 border-[#102436]">
                  {(
                    [
                      { id: 'left', label: 'A sinistra' },
                      { id: 'right', label: 'A destra' },
                    ] as { id: SidebarPosition; label: string }[]
                  ).map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => onUpdateSettings({ sidebarPosition: pos.id })}
                      className={`px-3.5 py-1.5 rounded-md text-sm font-bold cursor-pointer border-2 ${
                        settings.sidebarPosition === pos.id
                          ? 'bg-[#E8C568] text-[#141108] border-[#102436]'
                          : 'text-[#0B241B] hover:bg-[#D4EAE1] border-transparent'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[15px] font-bold text-[#0B241B]">
                  Scheda iniziale sotto al player
                </span>
                <select
                  value={settings.defaultTab}
                  onChange={(e) =>
                    onUpdateSettings({
                      defaultTab: e.target.value as ContentDefaultTab,
                    })
                  }
                  className="px-3.5 py-2 rounded-lg bg-[#E6F4EE] border-2 border-[#102436] text-[15px] font-bold text-[#0B241B] focus:outline-none focus:border-[#9E3B2B]"
                >
                  <option value="all">Tutto (Testo + Note + Trascrizione)</option>
                  <option value="story">Solo Testo dell&apos;episodio</option>
                  <option value="notes">Solo Note &amp; Approfondimenti</option>
                  <option value="transcript">Solo Trascrizione</option>
                </select>
              </div>

              <div className="space-y-2.5 pt-3 border-t-2 border-[#102436]/25">
                {(
                  [
                    { key: 'showVuMeter', label: 'Mostra VU Meter animato nello studio' },
                    { key: 'showSpeedControl', label: 'Mostra selettore velocità (1x – 2x)' },
                    { key: 'showDownloadButton', label: 'Mostra pulsante per scaricare MP3' },
                    { key: 'showSearchTranscript', label: 'Mostra barra di ricerca nella trascrizione' },
                  ] as const
                ).map((toggle) => (
                  <label
                    key={toggle.key}
                    className="flex items-center justify-between gap-3 py-2 px-3.5 rounded-lg bg-[#E6F4EE] border-2 border-[#102436]/70 cursor-pointer"
                  >
                    <span className="text-[15px] font-bold text-[#0B241B]">
                      {toggle.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={settings[toggle.key]}
                      onChange={(e) =>
                        onUpdateSettings({ [toggle.key]: e.target.checked })
                      }
                      className="w-5 h-5 rounded accent-[#9E3B2B] cursor-pointer"
                    />
                  </label>
                ))}
              </div>

              <div className="pt-3 border-t-2 border-[#102436]/25">
                <button
                  type="button"
                  onClick={onResetDemo}
                  className="w-full py-2.5 px-4 rounded-lg border-2 border-[#102436] bg-[#E8C568] hover:bg-[#D9B452] text-[15px] font-bold text-[#141108] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Ripristina episodi e impostazioni iniziali
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Column 2: Visual Themes & Accent Colors */}
        <div className="space-y-6">
          <section className="bg-[#E0DEF0] border-2 border-[#102436] rounded-xl overflow-hidden">
            <div className="px-6 py-3.5 bg-[#A6A2D4] border-b-2 border-[#102436]">
              <h3 className="font-display text-lg font-bold text-[#14122B]">
                3. Stile cromatico della pagina esportata
              </h3>
            </div>

            <div className="p-6 space-y-3">
              {(Object.keys(STUDIO_THEMES) as StudioThemeId[]).map((key) => {
                const t = STUDIO_THEMES[key];
                const active = settings.theme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: key })}
                    className={`w-full text-left p-4 rounded-xl border-2 flex items-center gap-4 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E8C568] border-[#102436]'
                        : 'bg-[#ECEBF6] border-[#102436] hover:bg-[#D8E6F2]'
                    }`}
                  >
                    {/* Mini 3-swatch visual preview of Frame / Header / Console */}
                    <div className="flex rounded-lg overflow-hidden border-2 border-[#102436] shrink-0">
                      <span
                        className="w-5 h-11 block"
                        style={{ backgroundColor: t.pageBg }}
                        title="Cornice"
                      />
                      <span
                        className="w-5 h-11 block"
                        style={{ backgroundColor: t.headerBg }}
                        title="Testata"
                      />
                      <span
                        className="w-5 h-11 block"
                        style={{ backgroundColor: t.consoleBg }}
                        title="Lettore"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-base font-bold text-[#14122B]">
                          {t.label}
                        </p>
                        {active && (
                          <span className="text-sm font-bold text-[#9E3B2B] shrink-0">
                            Selezionato
                          </span>
                        )}
                      </div>
                      <p className="text-[15px] font-medium text-[#222042] mt-0.5 leading-snug">
                        {t.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bg-[#9CC2DC] border-2 border-[#102436] rounded-xl overflow-hidden">
            <div className="px-6 py-3.5 bg-[#E8C568] border-b-2 border-[#102436]">
              <h3 className="font-display text-lg font-bold text-[#141108]">
                4. Colore dei pulsanti principali
              </h3>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {ACCENT_PRESETS.map((preset) => {
                  const selected =
                    settings.accentColor.toLowerCase() ===
                    preset.hex.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onUpdateSettings({ accentColor: preset.hex })}
                      className={`px-4 py-3 rounded-xl border-2 text-[15px] font-bold flex items-center gap-3 cursor-pointer ${
                        selected
                          ? 'bg-[#E8C568] border-[#102436] text-[#141108]'
                          : 'bg-[#D8E7F3] border-[#102436] text-[#0C1E2E] hover:bg-[#E4EEF6]'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-md shrink-0 border-2 border-[#102436]"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span className="truncate">{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#D8E7F3] border-2 border-[#102436] cursor-pointer">
                <span className="text-[15px] font-bold text-[#0C1E2E]">
                  Oppure scegli un colore personalizzato
                </span>
                <input
                  type="color"
                  value={settings.accentColor}
                  onChange={(e) =>
                    onUpdateSettings({ accentColor: e.target.value })
                  }
                  className="w-10 h-8 bg-transparent border-0 cursor-pointer"
                />
              </label>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
