import { create } from "zustand"

import { api, type Channel } from "@/lib/api"

export type ChannelInput = {
  channelLink: string
  webhookUrl: string
  template: string
}

type ChannelStore = {
  channels: Channel[]
  loading: boolean // true until the first fetch finishes
  error: string
  getChannels: () => Promise<void> // GET /channels
  createChannel: (input: ChannelInput) => Promise<string> // POST /channels
  testChannel: (input: ChannelInput) => Promise<string> // POST /channels/test
  removeChannel: (channel: Channel) => Promise<void> // DELETE /channels/:channelId/:webhookId
}

export const useChannels = create<ChannelStore>()((set, get) => ({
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
    const { message } = await api("/channels", "POST", input)
    await get().getChannels()
    return message
  },

  testChannel: async (input) => {
    const { message } = await api("/channels/test", "POST", input)
    return message
  },

  removeChannel: async ({ channelId, webhookId }) => {
    try {
      await api(`/channels/${channelId}/${webhookId}`, "DELETE")
      await get().getChannels()
    } catch (error) {
      set({ error: (error as Error).message })
    }
  },
}))
