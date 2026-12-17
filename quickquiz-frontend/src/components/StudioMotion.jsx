import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** ScreenBench Free Micro-Motion: 逐字波浪揭示 (Text Reveal) */
export function TextReveal({ text, className = '', interactive = false }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setVisible(true));
    return () => window.cancelAnimationFrame(raf);
  }, [text]);

  const replay = () => {
    if (!interactive) return;
    setVisible(false);
    window.setTimeout(() => setVisible(true), 60);
  };

  return (
    <span
      onClick={replay}
      title={interactive ? '点击重播文字波浪动画' : undefined}
      className={`sb-text-reveal ${visible ? 'is-in' : ''} ${interactive ? 'cursor-pointer' : ''} ${className}`}
    >
      {Array.from(text).map((char, index) => (
        <span
          key={`${index}-${char}`}
          className="sb-text-reveal-ch"
          style={{ transitionDelay: `${Math.min(index, 18) * 32}ms` }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}

/** ScreenBench Free Micro-Motion: 一键复制变态按钮 (Copy Button) */
export function CopyButton({ text, label = '复制', copiedLabel = '已复制', className = '' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (event) => {
    event?.stopPropagation?.();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1450);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`sb-copy-btn ${copied ? 'is-ok' : ''} ${className}`}
    >
      <span className="sb-copy-ic">
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      </span>
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}

/** ScreenBench Free Micro-Motion: 六点轨道加载 (Six Dot Orbit) */
export function SixDotOrbit({ size = 'md', label = '' }) {
  return (
    <div className="inline-flex flex-col items-center justify-center gap-3">
      <div className={`sb-six-orbit ${size === 'sm' ? 'is-sm' : ''}`} aria-hidden="true">
        <i style={{ '--i': 0 }} />
        <i style={{ '--i': 1 }} />
        <i style={{ '--i': 2 }} />
        <i style={{ '--i': 3 }} />
        <i style={{ '--i': 4 }} />
        <i style={{ '--i': 5 }} />
      </div>
      {label && <span className="text-sm font-medium text-[#5E5C57]">{label}</span>}
    </div>
  );
}
