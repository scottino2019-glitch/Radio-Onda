import { useEffect, useState } from 'react';
import { Check, Copy, Download, FileCode2, X } from 'lucide-react';
import { StudioProject } from '../types/podcast';
import { generateStandaloneHtml, slugifyFilename } from '../utils/htmlExporter';
import { STUDIO_THEMES } from '../utils/themeTokens';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: StudioProject;
  activeEpisodeId: string;
}

export function ExportModal({
  isOpen,
  onClose,
  project,
  activeEpisodeId,
}: ExportModalProps) {
  const [htmlOutput, setHtmlOutput] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setIsGenerating(true);
    setCopied(false);

    generateStandaloneHtml(project, activeEpisodeId)
      .then((html) => {
        if (!cancelled) {
          setHtmlOutput(html);
          setIsGenerating(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsGenerating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, project, activeEpisodeId]);

  if (!isOpen) return null;

  const filename = `${slugifyFilename(project.settings.stationName)}.html`;
  const sizeKb = Math.max(1, Math.round(new Blob([htmlOutput]).size / 1024));
  const themeLabel = STUDIO_THEMES[project.settings.theme]?.label ?? 'Studio';

  const handleDownload = () => {
    if (!htmlOutput) return;
    const blob = new Blob([htmlOutput], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    if (!htmlOutput) return;
    try {
      await navigator.clipboard.writeText(htmlOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-[#D8E6F2] border-2 border-[#102436] text-[#0C1E2E] overflow-hidden">
        <div className="px-6 py-4 border-b-2 border-[#102436] bg-[#E8C568] text-[#141108] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-5 h-5 text-[#9E3B2B]" />
            <h2
              id="export-modal-title"
              className="font-display text-lg font-bold"
            >
              Esporta pagina HTML autonoma
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra"
            className="p-1.5 rounded-lg text-[#141108] hover:bg-black/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-base font-semibold text-[#163047] leading-relaxed">
            Il file generato include la grafica scelta, le copertine, l&apos;elenco laterale degli episodi, il lettore MP3 integrato, testo extra, note di approfondimento e trascrizione interattiva in un unico file pronto da aprire o caricare online.
          </p>

          <div className="grid grid-cols-3 gap-3 p-4 rounded-lg bg-[#8CC2AE] border-2 border-[#102436] text-sm">
            <div>
              <span className="block text-[#0B241B] font-bold mb-0.5">Episodi</span>
              <span className="font-mono-tabular font-bold text-[#0B241B] text-base">
                {project.episodes.length}
              </span>
            </div>
            <div>
              <span className="block text-[#0B241B] font-bold mb-0.5">Tema</span>
              <span className="font-bold text-[#0B241B] truncate block text-base">
                {themeLabel}
              </span>
            </div>
            <div>
              <span className="block text-[#0B241B] font-bold mb-0.5">Dimensione</span>
              <span className="font-mono-tabular font-bold text-[#0B241B] text-base">
                {isGenerating ? '...' : `${sizeKb} KB`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              disabled={isGenerating || !htmlOutput}
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-lg border-2 border-[#102436] bg-[#9CC2DC] hover:bg-[#E8C568] text-sm font-bold text-[#0C1E2E] flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-[#1F5E4B]" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              {copied ? 'Codice copiato' : 'Copia codice HTML'}
            </button>

            <button
              type="button"
              disabled={isGenerating || !htmlOutput}
              onClick={handleDownload}
              className="px-5 py-2.5 rounded-lg bg-[#9E3B2B] hover:bg-[#822F21] text-[#F2F6FA] text-sm font-bold flex items-center gap-2 disabled:opacity-50 cursor-pointer border-2 border-[#5E1F15]"
            >
              <Download className="w-4 h-4" />
              {isGenerating ? 'Preparazione...' : `Scarica ${filename}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
