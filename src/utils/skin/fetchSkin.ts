import { createClient, openAPIBuilder } from 'apiful'
import { $fetch } from 'ofetch'

const hdskinsApi = createClient({
  baseURL: 'https://skins.minelittlepony-mod.com/api/v1',
}).with(openAPIBuilder<'hdskins'>())

let controller: AbortController | null = null

export async function fetchSkin(name: string): Promise<File> {
  controller?.abort()
  controller = new AbortController()

  const textures = await hdskinsApi('/user/lookup/name/{name}', {
    path: { name },
    signal: controller.signal,
  })
  const url = textures.textures?.skin?.url
  if (!url) {
    throw new Error(`No skin found for name: ${name}`)
  }

  const blob = await $fetch(url, { responseType: 'blob', signal: controller.signal })

  return new File([blob], `${textures.profileName}.png`)
}
