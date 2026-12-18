import { Button } from "@/components/ui/button"
import type { Channel } from "@/lib/api"

type Props = { channels: Channel[]; onRemove: (channel: Channel) => void }

export function ChannelList({ channels, onRemove }: Props) {
  return (
    <section className="py-20">
      <h2 className="mb-8 text-3xl font-bold tracking-tight">Watching.</h2>

      {channels.length === 0 ? (
        <p className="text-muted-foreground">No channels yet.</p>
      ) : (
        <ul className="divide-y border-y">
          {channels.map((channel, index) => (
            <li
              key={`${channel.channelId}-${channel.webhookId}`}
              className="flex items-center gap-4 py-5"
            >
              <span className="text-destructive w-16 font-mono text-sm">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1 truncate text-xl font-bold">
                {channel.name}
              </span>
              <Button variant="ghost" onClick={() => onRemove(channel)}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
