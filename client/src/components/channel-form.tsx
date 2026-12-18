import { LoaderCircleIcon } from "lucide-react"
import { type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useChannels, type ChannelInput } from "@/store/channels"

const underline =
  "h-12 border-0 border-b px-0 text-base font-normal focus-visible:border-foreground focus-visible:ring-0 md:text-lg"

export function ChannelForm() {
  const { busy, createChannel, testChannel } = useChannels()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const button = (event.nativeEvent as SubmitEvent).submitter
    const isTest = button?.getAttribute("value") === "test"

    try {
      const input = Object.fromEntries(new FormData(form)) as ChannelInput
      toast.success(await (isTest ? testChannel : createChannel)(input))
      if (!isTest) form.reset()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Add a channel.
      </h2>

      <label className="block font-bold">
        YouTube channel link or ID <span className="text-destructive">*</span>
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
        <Button
          type="submit"
          disabled={busy !== null}
          className="h-14 px-7 text-base sm:w-36"
        >
          {busy === "save" ? (
            <LoaderCircleIcon aria-label="Saving" className="animate-spin" />
          ) : (
            "Save →"
          )}
        </Button>
        <Button
          type="submit"
          value="test"
          variant="outline"
          disabled={busy !== null}
          className="h-14 px-7 text-base sm:w-36"
        >
          {busy === "test" ? (
            <LoaderCircleIcon aria-label="Sending" className="animate-spin" />
          ) : (
            "Send test"
          )}
        </Button>
      </div>
    </form>
  )
}
