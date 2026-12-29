// An empty box standing on an edge, where Mr. Clock sits. `says` is his line there; without one he sits quietly.
export function Perch({ id, says, className, ...props }: { id: string; says?: string } & React.ComponentProps<"div">) {
  return <div data-perch={id} data-says={says} className={`aspect-[720/633] w-(--clock) shrink-0 ${className}`} {...props} />;
}

// The top edge of a section. `phone` and `desk` are how far across it he sits, 0 to 1.
// Neighbours stay close together: he floats through all of them on one smooth path.
export function Roof({ phone, desk, ...perch }: { id: string; says: string; phone: number; desk: number }) {
  return (
    <div className="ledge relative">
      <Perch
        {...perch}
        style={{ "--phone": phone, "--desk": desk } as React.CSSProperties}
        className="absolute bottom-full left-[calc((100%-var(--clock))*var(--phone))] lg:left-[calc((100%-var(--clock))*var(--desk))]"
      />
    </div>
  );
}
