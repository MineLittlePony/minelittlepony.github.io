import { defineApifulConfig } from 'apiful/config'

export default defineApifulConfig({
  services: {
    modrinth: {
      schema: 'https://docs.modrinth.com/openapi.yaml',
    },
    hdskins: {
      schema: 'https://skins.minelittlepony-mod.com/docs/openapi.json',
    },
  },
})
