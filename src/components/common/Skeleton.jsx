export default function Skeleton({ className }) {
  return <div className={"skeleton rounded-lg " + (className || "h-4 w-full")} />;
}
