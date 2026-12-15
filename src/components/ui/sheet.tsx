"use client";
import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useSheetDrag } from "../../hooks/use-sheet-drag";
import { cn } from "../../lib/utils";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  titleHidden?: boolean;
  closeLabel: string;
  /** Width of the centered form, from 768 px up. */
  maxWidth?: number;
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
  children: ReactNode;
}

/** A modal that rises from the bottom and can be pulled down on a phone, and a centered dialog from 768 px up. */
export function Sheet({
  open,
  onOpenChange,
  title,
  titleHidden = false,
  closeLabel,
  maxWidth = 448,
  onOpenAutoFocus,
  onCloseAutoFocus,
  children,
}: SheetProps) {
  const { sheetRef, handleProps } = useSheetDrag(() => onOpenChange(false));

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <div className="sheet-root">
          <Dialog.Overlay className="sheet-scrim" />
          <Dialog.Content
            ref={sheetRef}
            className="sheet"
            style={{ ["--sheet-width" as string]: `${maxWidth}px` }}
            aria-describedby={undefined}
            onOpenAutoFocus={onOpenAutoFocus}
            onCloseAutoFocus={onCloseAutoFocus}
          >
            <div className="sheet-head" {...handleProps}>
              <span className="sheet-handle" aria-hidden="true" />
              <Dialog.Title
                className={cn(
                  titleHidden
                    ? "sr-only"
                    : "font-[family-name:var(--font-display-br)] text-[1.75rem] leading-[1.15] tracking-[-0.012em] text-[var(--ink-1)]"
                )}
              >
                {title}
              </Dialog.Title>
              <Dialog.Close className="sheet-close" aria-label={closeLabel}>
                <HugeiconsIcon icon={Cancel01Icon} size={18} aria-hidden="true" />
              </Dialog.Close>
            </div>
            <div className="sheet-body">{children}</div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
