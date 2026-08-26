import { LoadingState } from "@/components/loading-state";

export default function Loading() {
  return (
    <div className="mx-auto max-w-[1100px]">
      <LoadingState rows={5} />
    </div>
  );
}
