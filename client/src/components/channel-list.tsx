import { LoaderCircleIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import type { Channel } from "@/lib/api"
import { channelKey, useChannels } from "@/store/channels"

export function ChannelList() {
  const { busy, channels, loading, error, removeChannel } = useChannels()

  async function remove(channel: Channel) {
    try {
      await removeChannel(channel)
      toast.success(`Removed ${channel.name}`)
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <section className="py-14 sm:py-20">
      <h2 className="mb-8 text-3xl font-bold tracking-tight">Watching.</h2>

      {error && <p className="mb-4 text-destructive">{error}</p>}

      {loading ? (
        <div
          role="status"
          aria-label="Loading channels"
          className="divide-y border-y"
        >
          {[1, 2].map((row) => (
            <div
              key={row}
              className="flex h-21 animate-pulse items-center gap-4 motion-reduce:animate-none"
            >
              <div className="h-4 w-8 bg-muted sm:w-16" />
              <div className="h-5 w-1/2 bg-muted" />
            </div>
          ))}
        </div>
      ) : channels.length === 0 ? (
        <p className="text-muted-foreground">No channels yet.</p>
      ) : (
        <ul className="divide-y border-y">
          {channels.map((channel, index) => (
            <li
              key={channelKey(channel)}
              className="flex items-center gap-4 py-5"
            >
              <span className="w-8 font-mono text-sm text-destructive sm:w-16">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1 truncate text-lg font-bold sm:text-xl">
                {channel.name}
              </span>
              <Button
                variant="ghost"
                className="h-11 w-20"
                disabled={busy !== null}
                onClick={() => remove(channel)}
              >
                {busy === channelKey(channel) ? (
                  <LoaderCircleIcon
                    aria-label="Removing"
                    className="animate-spin"
                  />
                ) : (
                  "Remove"
                )}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
