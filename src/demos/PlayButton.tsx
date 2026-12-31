interface PlayButtonProps {
  playing: boolean;
  /** O que o botão controla: "vídeo" ou "animação". */
  subject: string;
  onClick: () => void;
}

export function PlayButton({ playing, subject, onClick }: PlayButtonProps) {
  return (
    <button type="button" onClick={onClick} aria-label={`${playing ? "Pausar" : "Tocar"} ${subject}`} className="flex size-11 flex-none items-center justify-center rounded-full border-0 bg-tint text-brand">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
      </svg>
    </button>
  );
}
