// ╔══════════════════════════════════════════════════════════════╗
// ║               📋  useClipboard Hook                         ║
// ║  Reusable hook for copy-to-clipboard with success feedback  ║
// ╚══════════════════════════════════════════════════════════════╝
//
// USAGE:
//   const { copyToClipboard, copiedText, isCopied } = useClipboard();
//
//   <TouchableOpacity onPress={() => copyToClipboard('Hello!')}>
//     <Text>{isCopied ? '✅ Copied!' : '📋 Copy'}</Text>
//   </TouchableOpacity>

import { useState, useCallback, useRef } from 'react';
import * as Clipboard from 'expo-clipboard';

interface UseClipboardOptions {
  /** How long (ms) the "copied" state stays true. Default: 2000 */
  resetAfter?: number;
}

interface UseClipboardReturn {
  /** Copy text to the clipboard */
  copyToClipboard: (text: string) => Promise<void>;
  /** Get current clipboard content */
  getClipboardContent: () => Promise<string>;
  /** The text that was most recently copied */
  copiedText: string | null;
  /** true for `resetAfter` ms after a successful copy */
  isCopied: boolean;
}

export function useClipboard(options?: UseClipboardOptions): UseClipboardReturn {
  const { resetAfter = 2000 } = options || {};

  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copyToClipboard = useCallback(async (text: string) => {
    await Clipboard.setStringAsync(text);
    setCopiedText(text);
    setIsCopied(true);

    // Clear any existing timer
    if (timerRef.current) clearTimeout(timerRef.current);

    // Reset "copied" state after delay
    timerRef.current = setTimeout(() => {
      setIsCopied(false);
    }, resetAfter);
  }, [resetAfter]);

  const getClipboardContent = useCallback(async () => {
    return await Clipboard.getStringAsync();
  }, []);

  return { copyToClipboard, getClipboardContent, copiedText, isCopied };
}
