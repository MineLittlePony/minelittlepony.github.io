import { defineApifulConfig } from 'apiful/config'

export default defineApifulConfig({
  services: {
    modrinth: {
      schema: 'https://docs.modrinth.com/openapi.yaml',
    },
  },
})
