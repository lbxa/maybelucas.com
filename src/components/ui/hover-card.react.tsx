/** @jsxImportSource react */
import { PreviewCard } from "@base-ui/react/preview-card";
import { cn } from "@/lib/utils";

export const HoverCard = PreviewCard.Root;

// Pass existing MDX links straight to Base UI's Floating UI positioner.
export function HoverCardContent({
  anchor,
  container,
  side = "top",
  sideOffset = 10,
  align = "center",
  className,
  ...props
}: PreviewCard.Popup.Props &
  Pick<PreviewCard.Portal.Props, "container"> &
  Pick<PreviewCard.Positioner.Props, "anchor" | "side" | "sideOffset" | "align">) {
  return (
    <PreviewCard.Portal container={container}>
      <PreviewCard.Positioner
        anchor={anchor}
        positionMethod="fixed"
        side={side}
        sideOffset={sideOffset}
        align={align}
        collisionPadding={12}
        className="isolate z-50 data-[anchor-hidden]:invisible print:hidden"
      >
        <PreviewCard.Popup
          data-slot="hover-card-content"
          className={cn(
            "w-80 max-w-(--available-width) max-h-(--available-height) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-lg ring-1 ring-popover-foreground/10 outline-hidden",
            "origin-(--transform-origin) motion-safe:transition-[opacity,scale] motion-safe:duration-150 data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0",
            className
          )}
          {...props}
        />
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  );
}
