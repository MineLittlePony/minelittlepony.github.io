import { createClient, openAPIBuilder } from 'apiful'
import { atom, computed, loadable } from 'atomous'
import { mapValues, objectify, unique } from 'radashi'
import { Downloads } from './data'

const fetch = createClient({
  baseURL: 'https://api.modrinth.com/v2',
  cache: 'force-cache',
}).with(openAPIBuilder<'modrinth'>())

const RELEASE_REGEX = /^\d+\.\d+(?:\.\d+)?$/

function isRelease(version: string) {
  return RELEASE_REGEX.test(version)
}

const ids = JSON.stringify(unique(Downloads.groups.map((group) => {
  return group.items.map(item => item.id)
}).flat()))

export const $context = loadable(computed(async (_get, signal) => {
  const data = await fetch('/projects', {
    query: { ids },
    signal,
  })

  const projectsDict = objectify(data, project => project.id)
  const rootProject = projectsDict[Downloads.rootProject.id]

  if (!rootProject) throw new Error('Failed to get root project data')

  const $selectedVersion = atom<string | null>(null)
  const $showAllVersions = atom(false)

  const $gameVersions = computed(() => {
    if (!rootProject.game_versions?.length) return []

    let result = rootProject.game_versions

    if ($showAllVersions.get()) {
      result = result.slice()
    } else {
      result = result.filter(isRelease)
    }

    return result.reverse()
  })

  const $currentVersion = computed(() => {
    return $selectedVersion.get() ?? $gameVersions.get()[0] ?? 'N/A'
  })

  const $gameVersionsParam = computed(() => {
    return JSON.stringify([
      $currentVersion.get(),
    ])
  })

  const projectsData = mapValues(projectsDict, (project) => {
    const $versions = loadable(computed(async (get, signal) => {
      return await fetch('/project/{id|slug}/version', {
        path: { 'id|slug': project.id },
        query: {
          featured: true,
          game_versions: get($gameVersionsParam),
        },
        signal,
      })
    }))

    return { project, $versions }
  })

  const groups = Downloads.groups.map((group) => {
    return {
      ...group,
      items: group.items.map((item) => {
        const data = projectsData[item.id]

        if (!data) throw new Error(`Failed to get data for project "${item.name}"`)

        return {
          id: data.project.slug ?? data.project.id,
          name: data.project.title ?? item.name,
          ...data,
        }
      }),
    }
  })

  return {
    $selectedVersion,
    $showAllVersions,
    $currentVersion,
    $gameVersions,
    groups,
  }
}))
