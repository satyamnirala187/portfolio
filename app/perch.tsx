// An empty box standing on an edge, where Mr. Clock sits. `says` is his line there; without one he sits quietly.
export function Perch({ id, says, className, ...props }: { id: string; says?: string } & React.ComponentProps<"div">) {
  return <div data-perch={id} data-says={says} className={`aspect-[720/633] w-(--clock) shrink-0 ${className}`} {...props} />;
}

// The top edge of a section. He sits at its right end, in his lane, so his way from one to the next is straight down.
export function Roof(perch: { id: string; says: string }) {
  return (
    <div className="ledge relative">
      <Perch {...perch} className="absolute -right-(--out) bottom-full" />
    </div>
  );
}
