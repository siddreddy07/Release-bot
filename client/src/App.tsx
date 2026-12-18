import { useEffect, useState } from "react"

import { ChannelForm } from "@/components/channel-form"
import { ChannelList } from "@/components/channel-list"
import { Hero } from "@/components/hero"
import { api, type Channel } from "@/lib/api"

const getChannels = () =>
  api<Channel[]>("/channels").then((result) => result.data ?? [])

export default function App() {
  const [channels, setChannels] = useState<Channel[]>([])
  const [error, setError] = useState("")

  const showError = (error: Error) => setError(error.message)
  const load = () => getChannels().then(setChannels).catch(showError)

  useEffect(() => {
    getChannels().then(setChannels).catch(showError)
  }, [])

  async function remove({ channelId, webhookId }: Channel) {
    setError("")
    await api(`/channels/${channelId}/${webhookId}`, "DELETE")
      .then(load)
      .catch(showError)
  }

  return (
    <>
      <header className="flex justify-between p-4 font-mono text-sm font-medium">
        <span>release bot</span>
        <span>youtube → discord</span>
      </header>

      <main className="mx-auto max-w-3xl px-6 pb-10">
        <Hero />
        <ChannelForm onSaved={load} />
        {error && <p className="text-destructive mt-6">{error}</p>}
        <ChannelList channels={channels} onRemove={remove} />
      </main>
    </>
  )
}
