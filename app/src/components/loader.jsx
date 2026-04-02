import { Skeleton } from "@/components/ui/skeleton"

const Loader = ({ size }) => {
  if (size === "small") {
    return <Skeleton className="h-4 w-20 rounded-none" />
  }

  return (
    <div className="m-8 space-y-3">
      <Skeleton className="h-10 w-full rounded-none" />
      <Skeleton className="h-32 w-full rounded-none" />
      <Skeleton className="h-32 w-full rounded-none" />
    </div>
  )
}

export default Loader
