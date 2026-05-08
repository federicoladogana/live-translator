"use client";

interface MicButtonProps {
  isListening: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export function MicButton({ isListening, disabled, onClick }: MicButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative w-20 h-20 rounded-full flex items-center justify-center
        transition-all duration-200
        ${isListening
          ? "bg-red-600 hover:bg-red-700 mic-pulse"
          : "bg-primary hover:bg-accent"}
        ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}
        text-white shadow-lg
      `}
      aria-label={isListening ? "Ferma registrazione" : "Avvia registrazione"}
    >
      {isListening ? (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      ) : (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3z" />
          <path d="M19 11a1 1 0 1 0-2 0 5 5 0 1 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.92V21a1 1 0 1 0 2 0v-3.08A7 7 0 0 0 19 11z" />
        </svg>
      )}
    </button>
  );
}
