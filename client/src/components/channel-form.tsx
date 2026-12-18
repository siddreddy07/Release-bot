import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { api } from "@/lib/api"

const underline =
  "h-12 border-0 border-b px-0 text-lg font-normal focus-visible:border-foreground focus-visible:ring-0 md:text-lg"

export function ChannelForm({ onSaved }: { onSaved: () => void }) {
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
      const result = await api(
        isTest ? "/channels/test" : "/channels",
        "POST",
        Object.fromEntries(new FormData(form))
      )
      setMessage(result.message)
      if (!isTest) {
        form.reset()
        onSaved()
      }
    } catch (error) {
      setMessage((error as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      <h2 className="text-5xl font-bold tracking-tight">Add a channel.</h2>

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
        <span className="text-muted-foreground block text-sm font-normal">
          Optional. You can use {"{channel}, {title} and {url}"}.
        </span>
        <Textarea
          name="template"
          maxLength={1500}
          placeholder={"🎬 **{channel}** just uploaded: **{title}**\n{url}"}
          className="focus-visible:border-foreground mt-3 min-h-32 p-4 text-lg font-normal focus-visible:ring-0 md:text-lg"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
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

      <p role="status" className="font-hand text-destructive text-3xl">
        {message}
      </p>
    </form>
  )
}
