import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Clock,
  Copy,
  Disc3,
  FileText,
  Headphones,
  ImagePlus,
  Link2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { PodcastEpisode } from '../types/podcast';
import {
  compressImageFileToDataUri,
  formatTime,
  parseTranscriptFile,
  readFileAsDataUri,
} from '../utils/mediaHelpers';

interface EpisodeWorkspaceProps {
  episodes: PodcastEpisode[];
  activeEpisodeId: string;
  currentPlaybackSeconds: number;
  onSelectEpisode: (id: string) => void;
  onUpdateEpisode: (id: string, patch: Partial<PodcastEpisode>) => void;
  onAddEpisode: () => void;
  onDuplicateEpisode: (id: string) => void;
  onDeleteEpisode: (id: string) => void;
  onMoveEpisode: (id: string, direction: 'up' | 'down') => void;
  onGoToPreview: () => void;
}

export function EpisodeWorkspace({
  episodes,
  activeEpisodeId,
  currentPlaybackSeconds,
  onSelectEpisode,
  onUpdateEpisode,
  onAddEpisode,
  onDuplicateEpisode,
  onDeleteEpisode,
  onMoveEpisode,
  onGoToPreview,
}: EpisodeWorkspaceProps) {
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);
  const [transcriptFeedback, setTranscriptFeedback] = useState<string | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const mp3InputRef = useRef<HTMLInputElement | null>(null);
  const transcriptInputRef = useRef<HTMLInputElement | null>(null);
  const transcriptTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeEpisode =
    episodes.find((e) => e.id === activeEpisodeId) ?? episodes[0];

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeEpisode) return;
    try {
      const dataUri = await compressImageFileToDataUri(file, 760);
      onUpdateEpisode(activeEpisode.id, { coverUrl: dataUri });
      setUploadFeedback(
        'Copertina personale caricata e pronta anche per il file HTML autonomo.'
      );
      setTimeout(() => setUploadFeedback(null), 3500);
    } catch {
      setUploadFeedback('Impossibile elaborare l’immagine scelta.');
    }
    e.target.value = '';
  };

  const handleMp3Upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeEpisode) return;
    const sizeMb = file.size / (1024 * 1024);
    try {
      if (sizeMb > 8) {
        const blobUrl = URL.createObjectURL(file);
        onUpdateEpisode(activeEpisode.id, { mp3Url: blobUrl });
        setUploadFeedback(
          `Audio caricato per l'anteprima (${sizeMb.toFixed(1)} MB). Per l'HTML scaricabile usa un link MP3 pubblico.`
        );
      } else {
        const dataUri = await readFileAsDataUri(file);
        onUpdateEpisode(activeEpisode.id, { mp3Url: dataUri });
        setUploadFeedback(
          `File audio incorporato (${sizeMb.toFixed(1)} MB) e pronto per l'HTML autonomo.`
        );
      }
      setTimeout(() => setUploadFeedback(null), 4500);
    } catch {
      setUploadFeedback('Errore durante il caricamento del file audio.');
    }
    e.target.value = '';
  };

  const insertCurrentTimestamp = () => {
    if (!activeEpisode) return;
    const stamp = `[${formatTime(currentPlaybackSeconds)}] `;
    const textarea = transcriptTextareaRef.current;
    if (!textarea) {
      onUpdateEpisode(activeEpisode.id, {
        transcript: activeEpisode.transcript
          ? `${activeEpisode.transcript}\n${stamp}`
          : stamp,
      });
      return;
    }

    const start = textarea.selectionStart ?? activeEpisode.transcript.length;
    const end = textarea.selectionEnd ?? start;
    const before = activeEpisode.transcript.slice(0, start);
    const after = activeEpisode.transcript.slice(end);
    const prefix = before.length > 0 && !before.endsWith('\n') ? '\n' : '';
    const updated = `${before}${prefix}${stamp}${after}`;
    onUpdateEpisode(activeEpisode.id, { transcript: updated });
    requestAnimationFrame(() => {
      textarea.focus();
      const cursorPos = before.length + prefix.length + stamp.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const handleTranscriptUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !activeEpisode) return;
    try {
      const text = await file.text();
      const result = parseTranscriptFile(text, file.name);
      if (!result.formatted.trim()) {
        setTranscriptFeedback('Il file selezionato è vuoto o non contiene testo leggibile.');
      } else {
        onUpdateEpisode(activeEpisode.id, { transcript: result.formatted });
        setTranscriptFeedback(
          result.formatLabel === 'TXT'
            ? `File TXT importato (${result.cueCount} righe).`
            : `File ${result.formatLabel} importato: ${result.cueCount} battute convertite con orari cliccabili.`
        );
      }
      setTimeout(() => setTranscriptFeedback(null), 5000);
    } catch {
      setTranscriptFeedback('Impossibile leggere il file di trascrizione scelto.');
    }
    e.target.value = '';
  };

  return (
    <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
      {/* Left Episode List Card (Mint-Sage + Gold Header) */}
      <aside className="bg-[#8CC2AE] border-2 border-[#102436] rounded-xl overflow-hidden lg:sticky lg:top-6">
        <div className="px-5 py-4 bg-[#E8C568] border-b-2 border-[#102436] text-[#141108] flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">
            Episodi ({episodes.length})
          </h2>
          <button
            type="button"
            onClick={onAddEpisode}
            className="px-3.5 py-2 rounded-lg bg-[#9E3B2B] hover:bg-[#822F21] text-[#F2F6FA] text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Aggiungi
          </button>
        </div>

        <div className="divide-y-2 divide-[#102436]/35 max-h-[70vh] overflow-y-auto studio-scroll">
          {episodes.map((ep, idx) => {
            const selected = ep.id === activeEpisode?.id;
            return (
              <div
                key={ep.id}
                className={`p-4 transition-colors ${
                  selected ? 'bg-[#E2F0EA]' : 'bg-[#B3DACB] hover:bg-[#CCE6DC]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectEpisode(ep.id)}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`font-mono-tabular text-sm font-bold ${
                          selected ? 'text-[#9E3B2B]' : 'text-[#0B241B]'
                        }`}
                      >
                        {ep.number || `EP. ${idx + 1}`}
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-[#1A4234]">
                        {ep.durationLabel || '—'}
                      </span>
                    </div>
                    <p className="text-base font-bold text-[#0B241B] leading-snug line-clamp-2">
                      {ep.title || 'Episodio senza titolo'}
                    </p>
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-[#102436]/25">
                  <span className="text-sm font-bold text-[#1A4234]">
                    {selected ? 'In modifica' : ep.date}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onMoveEpisode(ep.id, 'up')}
                      disabled={idx === 0}
                      title="Sposta su"
                      className="p-1.5 rounded-md border-2 border-[#102436] bg-[#D8E7F3] text-[#0C1E2E] hover:bg-[#E8C568] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveEpisode(ep.id, 'down')}
                      disabled={idx === episodes.length - 1}
                      title="Sposta giù"
                      className="p-1.5 rounded-md border-2 border-[#102436] bg-[#D8E7F3] text-[#0C1E2E] hover:bg-[#E8C568] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateEpisode(ep.id)}
                      title="Duplica episodio"
                      className="p-1.5 rounded-md border-2 border-[#102436] bg-[#D8E7F3] text-[#0C1E2E] hover:bg-[#E8C568] cursor-pointer"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEpisode(ep.id)}
                      disabled={episodes.length <= 1}
                      title="Elimina episodio"
                      className="p-1.5 rounded-md border-2 border-[#9E3B2B] bg-[#F2D5CF] text-[#9E3B2B] hover:bg-[#E8BCB3] disabled:opacity-35 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Right Spacious Episode Form (4 Distinct Contrasting Cards) */}
      {activeEpisode && (
        <div className="space-y-6">
          {uploadFeedback && (
            <div className="px-4 py-3 rounded-xl bg-[#D4EAE1] border-2 border-[#1F5E4B] text-[#0B241B] text-base font-bold">
              {uploadFeedback}
            </div>
          )}

          {/* Card 1: Audio MP3 & Cover Artwork */}
          <section className="bg-[#9CC2DC] border-2 border-[#102436] rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-[#E8C568] border-b-2 border-[#102436] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#141108]">
                  1. Dettagli puntata, MP3 e copertina
                </h2>
                <p className="text-[15px] font-semibold text-[#382E12] mt-0.5">
                  Inserisci i link pubblici dei tuoi file MP3 e carica la copertina personale.
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToPreview}
                className="px-4 py-2 rounded-lg bg-[#9E3B2B] hover:bg-[#822F21] text-[#F2F6FA] text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                Vedi nell&apos;anteprima →
              </button>
            </div>

            <div className="p-6 sm:p-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[15px] font-bold text-[#0C1E2E] mb-1.5">
                    Numero episodio
                  </label>
                  <input
                    type="text"
                    value={activeEpisode.number}
                    onChange={(e) =>
                      onUpdateEpisode(activeEpisode.id, { number: e.target.value })
                    }
                    placeholder="EP. 01"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#E4EEF6] border-2 border-[#102436] text-base font-bold text-[#0C1E2E] font-mono-tabular focus:outline-none focus:border-[#9E3B2B]"
                  />
                </div>
                <div>
                  <label className="block text-[15px] font-bold text-[#0C1E2E] mb-1.5">
                    Data pubblicazione
                  </label>
                  <input
                    type="text"
                    value={activeEpisode.date}
                    onChange={(e) =>
                      onUpdateEpisode(activeEpisode.id, { date: e.target.value })
                    }
                    placeholder="10 Dicembre 2026"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#E4EEF6] border-2 border-[#102436] text-base font-medium text-[#0C1E2E] focus:outline-none focus:border-[#9E3B2B]"
                  />
                </div>
                <div>
                  <label className="block text-[15px] font-bold text-[#0C1E2E] mb-1.5">
                    Durata indicativa
                  </label>
                  <input
                    type="text"
                    value={activeEpisode.durationLabel}
                    onChange={(e) =>
                      onUpdateEpisode(activeEpisode.id, {
                        durationLabel: e.target.value,
                      })
                    }
                    placeholder="24:10"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#E4EEF6] border-2 border-[#102436] text-base font-bold text-[#0C1E2E] font-mono-tabular focus:outline-none focus:border-[#9E3B2B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-[15px] font-bold text-[#0C1E2E] mb-1.5">
                    Titolo della puntata
                  </label>
                  <input
                    type="text"
                    value={activeEpisode.title}
                    onChange={(e) =>
                      onUpdateEpisode(activeEpisode.id, { title: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-lg bg-[#E4EEF6] border-2 border-[#102436] text-base font-bold text-[#0C1E2E] focus:outline-none focus:border-[#9E3B2B]"
                  />
                </div>
                <div>
                  <label className="block text-[15px] font-bold text-[#0C1E2E] mb-1.5">
                    Sottotitolo / Sintesi
                  </label>
                  <input
                    type="text"
                    value={activeEpisode.subtitle}
                    onChange={(e) =>
                      onUpdateEpisode(activeEpisode.id, { subtitle: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-lg bg-[#E4EEF6] border-2 border-[#102436] text-base font-medium text-[#0C1E2E] focus:outline-none focus:border-[#9E3B2B]"
                  />
                </div>
              </div>

              {/* Public MP3 & Cover side by side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="p-4 rounded-xl bg-[#8CC2AE] border-2 border-[#102436] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[15px] font-bold text-[#0B241B] flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-[#9E3B2B]" />
                      Link file MP3 pubblico
                    </label>
                    <button
                      type="button"
                      onClick={() => mp3InputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-[#E4EEF6] border-2 border-[#102436] hover:bg-[#E8C568] text-sm font-bold text-[#0C1E2E] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Carica locale
                    </button>
                    <input
                      ref={mp3InputRef}
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/*"
                      onChange={handleMp3Upload}
                      className="hidden"
                    />
                  </div>

                  <input
                    type="url"
                    value={
                      activeEpisode.mp3Url.startsWith('data:')
                        ? '(File audio incorporato)'
                        : activeEpisode.mp3Url
                    }
                    onChange={(e) =>
                      onUpdateEpisode(activeEpisode.id, { mp3Url: e.target.value })
                    }
                    placeholder="https://tuosito.it/audio/episodio1.mp3"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#E4EEF6] border-2 border-[#102436] text-[15px] text-[#0C1E2E] font-mono focus:outline-none focus:border-[#9E3B2B]"
                  />
                  {activeEpisode.mp3Url.startsWith('data:') && (
                    <button
                      type="button"
                      onClick={() => onUpdateEpisode(activeEpisode.id, { mp3Url: '' })}
                      className="text-sm font-bold text-[#9E3B2B] hover:underline cursor-pointer"
                    >
                      Rimuovi file locale e usa link URL
                    </button>
                  )}
                  <p className="text-sm font-semibold text-[#0B241B] leading-relaxed">
                    Incolla l&apos;indirizzo pubblico del tuo file MP3. Se vuoto, il player riproduce una traccia demo.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#A6A2D4] border-2 border-[#102436] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[15px] font-bold text-[#14122B] flex items-center gap-2">
                      <ImagePlus className="w-4 h-4 text-[#9E3B2B]" />
                      Copertina personale
                    </label>
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-[#E4EEF6] hover:bg-[#E8C568] border-2 border-[#102436] text-[#0C1E2E] text-sm font-bold cursor-pointer"
                    >
                      Scegli immagine
                    </button>
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-20 h-20 rounded-lg border-2 border-[#102436] bg-[#E4EEF6] overflow-hidden shrink-0 flex items-center justify-center">
                      {activeEpisode.coverUrl ? (
                        <img
                          src={activeEpisode.coverUrl}
                          alt="Anteprima copertina"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Disc3 className="w-8 h-8 text-[#102436]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <input
                        type="url"
                        value={
                          activeEpisode.coverUrl.startsWith('data:')
                            ? '(Immagine personale caricata)'
                            : activeEpisode.coverUrl
                        }
                        onChange={(e) =>
                          onUpdateEpisode(activeEpisode.id, {
                            coverUrl: e.target.value,
                          })
                        }
                        placeholder="https://... oppure carica dal computer"
                        className="w-full px-3 py-2 rounded-lg bg-[#E4EEF6] border-2 border-[#102436] text-[15px] text-[#0C1E2E] focus:outline-none focus:border-[#9E3B2B]"
                      />
                      {activeEpisode.coverUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateEpisode(activeEpisode.id, { coverUrl: '' })
                          }
                          className="text-sm font-bold text-[#9E3B2B] hover:underline cursor-pointer"
                        >
                          Rimuovi copertina
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Card 2: Testo dell'episodio (Contenuto extra) */}
          <section className="bg-[#D8E6F2] border-2 border-[#102436] rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-[#8CB4D2] border-b-2 border-[#102436] flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-[#0C1E2E]" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#0C1E2E]">
                  2. Testo dell&apos;episodio (Contenuto extra)
                </h2>
                <p className="text-[15px] font-semibold text-[#163047]">
                  Un articolo o racconto in più dedicato alla puntata, separato dalle note e dalla trascrizione.
                </p>
              </div>
            </div>
            <div className="p-6 sm:p-7">
              <textarea
                rows={6}
                value={activeEpisode.storyText ?? ''}
                onChange={(e) =>
                  onUpdateEpisode(activeEpisode.id, { storyText: e.target.value })
                }
                placeholder="Scrivi qui il testo editoriale o il racconto extra dell'episodio..."
                className="w-full px-4 py-3 rounded-lg bg-[#E8F1F8] border-2 border-[#102436] text-base font-medium text-[#0C1E2E] leading-relaxed focus:outline-none focus:border-[#9E3B2B] resize-y"
              />
            </div>
          </section>

          {/* Card 3: Note e Approfondimenti */}
          <section className="bg-[#D4EAE1] border-2 border-[#102436] rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-[#84BFA8] border-b-2 border-[#102436] flex items-center gap-2.5">
              <Headphones className="w-5 h-5 text-[#0B241B]" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B241B]">
                  3. Note e approfondimenti
                </h2>
                <p className="text-[15px] font-semibold text-[#153B2D]">
                  Riferimenti tecnici, link, attrezzatura e spunti per approfondire i temi della puntata.
                </p>
              </div>
            </div>
            <div className="p-6 sm:p-7">
              <textarea
                rows={6}
                value={activeEpisode.notes}
                onChange={(e) =>
                  onUpdateEpisode(activeEpisode.id, { notes: e.target.value })
                }
                placeholder="• Riferimento o risorsa citata...\n• Dettagli tecnici di registrazione..."
                className="w-full px-4 py-3 rounded-lg bg-[#E6F4EE] border-2 border-[#102436] text-base font-medium text-[#0B241B] leading-relaxed focus:outline-none focus:border-[#9E3B2B] resize-y"
              />
            </div>
          </section>

          {/* Card 4: Trascrizione completa */}
          <section className="bg-[#E0DEF0] border-2 border-[#102436] rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-[#A6A2D4] border-b-2 border-[#102436] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[#14122B]" />
                <div>
                  <h2 className="font-display text-xl font-bold text-[#14122B]">
                    4. Trascrizione completa
                  </h2>
                  <p className="text-[15px] font-semibold text-[#26234D]">
                    Usa <code className="px-1.5 py-0.5 rounded bg-[#E0DEF0] border border-[#102436] font-mono text-[#14122B]">[01:25]</code> per orari cliccabili oppure importa file VTT, SRT o TXT.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => transcriptInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-lg bg-[#E4EEF6] border-2 border-[#102436] hover:bg-[#D4EAE1] text-sm font-bold text-[#0C1E2E] flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#1F5E4B]" />
                  Importa VTT / SRT / TXT
                </button>
                <input
                  ref={transcriptInputRef}
                  type="file"
                  accept=".vtt,.srt,.txt,text/vtt,application/x-subrip,text/plain"
                  onChange={handleTranscriptUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={insertCurrentTimestamp}
                  className="px-3.5 py-2 rounded-lg bg-[#E8C568] border-2 border-[#102436] hover:bg-[#D9B452] text-sm font-mono-tabular font-bold text-[#141108] flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-[#9E3B2B]" />
                  Inserisci [{formatTime(currentPlaybackSeconds)}]
                </button>
              </div>
            </div>
            <div className="p-6 sm:p-7 space-y-3">
              {transcriptFeedback && (
                <div className="px-4 py-2.5 rounded-lg bg-[#D4EAE1] border-2 border-[#1F5E4B] text-[#0B241B] text-sm font-bold">
                  {transcriptFeedback}
                </div>
              )}
              <textarea
                ref={transcriptTextareaRef}
                rows={10}
                value={activeEpisode.transcript}
                onChange={(e) =>
                  onUpdateEpisode(activeEpisode.id, { transcript: e.target.value })
                }
                placeholder="[00:00] Conduttore: Benvenuti in studio..."
                className="w-full px-4 py-3 rounded-lg bg-[#ECEBF6] border-2 border-[#102436] text-base font-medium text-[#14122B] leading-relaxed focus:outline-none focus:border-[#9E3B2B] resize-y"
              />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
