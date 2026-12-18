import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useChannels, type ChannelInput } from "@/store/channels"

const underline =
  "h-12 border-0 border-b px-0 text-base font-normal focus-visible:border-foreground focus-visible:ring-0 md:text-lg"

export function ChannelForm() {
  const { createChannel, testChannel } = useChannels()
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const button = (event.nativeEvent as SubmitEvent).submitter
    const isTest = button?.getAttribute("value") === "test"

    setBusy(true)
    setMessage("Working...")
    try {
      const input = Object.fromEntries(new FormData(form)) as ChannelInput
      setMessage(await (isTest ? testChannel : createChannel)(input))
      if (!isTest) form.reset()
    } catch (error) {
      setMessage((error as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Add a channel.
      </h2>

      <label className="block font-bold">
        YouTube channel link <span className="text-destructive">*</span>
        <Input
          name="channelLink"
          placeholder="https://www.youtube.com/@name"
          className={underline}
          required
        />
      </label>

      <label className="block font-bold">
        Discord webhook URL <span className="text-destructive">*</span>
        <Input
          name="webhookUrl"
          type="password"
          placeholder="https://discord.com/api/webhooks/..."
          className={underline}
          required
        />
      </label>

      <label className="block font-bold">
        Message
        <span className="block text-sm font-normal text-muted-foreground">
          Optional. You can use {"{channel}, {title} and {url}"}.
        </span>
        <Textarea
          name="template"
          maxLength={1500}
          placeholder={"🎬 **{channel}** just uploaded: **{title}**\n{url}"}
          className="mt-3 min-h-32 p-4 text-base font-normal focus-visible:border-foreground focus-visible:ring-0 md:text-lg"
        />
      </label>

      <div className="grid grid-cols-2 gap-3 sm:flex">
        <Button type="submit" disabled={busy} className="h-14 px-7 text-base">
          Save →
        </Button>
        <Button
          type="submit"
          value="test"
          variant="outline"
          disabled={busy}
          className="h-14 px-7 text-base"
        >
          Send test
        </Button>
      </div>

      <p role="status" className="font-hand text-3xl text-destructive">
        {message}
      </p>
    </form>
  )
}
