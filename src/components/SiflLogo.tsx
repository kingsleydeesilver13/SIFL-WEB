export function SiflMark({ className = 'h-8 w-auto' }: { className?: string }) {
  return (
    <img
      src="/sifl-mark.png"
      alt="Senators Integrated Firm Limited (SIFL) Logo"
      className={`${className} object-contain select-none`}
      draggable={false}
    />
  );
}
