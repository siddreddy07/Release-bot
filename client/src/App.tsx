import { useEffect } from "react"

import { ChannelForm } from "@/components/channel-form"
import { ChannelList } from "@/components/channel-list"
import { Hero } from "@/components/hero"
import { useChannels } from "@/store/channels"

export default function App() {
  const getChannels = useChannels((state) => state.getChannels)

  useEffect(() => {
    getChannels()
  }, [getChannels])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-10 flex justify-between p-4 font-mono text-sm font-medium backdrop-blur-[2px]">
        <span>release bot</span>
        <span>youtube → discord</span>
      </header>

      <main className="mx-auto max-w-3xl px-6 pb-10">
        <Hero />
        <ChannelForm />
        <ChannelList />
      </main>
    </>
  )
}
