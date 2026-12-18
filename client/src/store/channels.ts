import { create } from "zustand"

import { api, type Channel } from "@/lib/api"

export type ChannelInput = {
  channelLink: string
  webhookUrl: string
  template: string
}

export const channelKey = ({ channelId, webhookId }: Channel) =>
  `${channelId}-${webhookId}`

type ChannelStore = {
  // the one action in progress: every button is disabled until it finishes
  busy: string | null // "save", "test" or the key of the row being removed
  channels: Channel[]
  loading: boolean // true until the first fetch finishes
  error: string
  getChannels: () => Promise<void> // GET /channels
  createChannel: (input: ChannelInput) => Promise<string> // POST /channels
  testChannel: (input: ChannelInput) => Promise<string> // POST /channels/test
  removeChannel: (channel: Channel) => Promise<void> // DELETE /channels/:channelId/:webhookId
}

export const useChannels = create<ChannelStore>()((set, get) => ({
  busy: null,
  channels: [],
  loading: true,
  error: "",

  getChannels: async () => {
    try {
      const { data = [] } = await api<Channel[]>("/channels")
      set({ channels: data, error: "", loading: false })
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
    }
  },

  createChannel: async (input) => {
    set({ busy: "save" })
    try {
      const { message } = await api("/channels", "POST", input)
      await get().getChannels()
      return message
    } finally {
      set({ busy: null })
    }
  },

  testChannel: async (input) => {
    set({ busy: "test" })
    try {
      const { message } = await api("/channels/test", "POST", input)
      return message
    } finally {
      set({ busy: null })
    }
  },

  removeChannel: async (channel) => {
    const { channelId, webhookId } = channel
    set({ busy: channelKey(channel) })
    try {
      await api(`/channels/${channelId}/${webhookId}`, "DELETE")
      await get().getChannels()
    } finally {
      set({ busy: null })
    }
  },
}))
